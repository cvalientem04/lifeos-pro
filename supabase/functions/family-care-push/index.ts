import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

type PushSubscriptionInput = {
  endpoint?: unknown;
  keys?: { p256dh?: unknown; auth?: unknown };
};

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function errorResponse(message: string, status = 400) {
  return jsonResponse({ error: message }, status);
}

function requiredEnv(name: string) {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

function defaultKey(legacyName: string, keyCollectionName: string) {
  const legacyKey = Deno.env.get(legacyName);
  if (legacyKey) return legacyKey;
  const keyCollection = Deno.env.get(keyCollectionName);
  if (!keyCollection) throw new Error(`Missing Supabase environment variable: ${keyCollectionName}`);
  const defaultKeyValue = JSON.parse(keyCollection).default;
  if (!defaultKeyValue) throw new Error(`Missing default key in ${keyCollectionName}`);
  return defaultKeyValue;
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") return errorResponse("Method not allowed.", 405);

  const authorization = request.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) return errorResponse("Authentication required.", 401);

  try {
    const supabaseUrl = requiredEnv("SUPABASE_URL");
    const anonKey = defaultKey("SUPABASE_ANON_KEY", "SUPABASE_PUBLISHABLE_KEYS");
    const serviceRoleKey = defaultKey("SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_SECRET_KEYS");
    const authClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const accessToken = authorization.slice("Bearer ".length);
    const { data: authData, error: authError } = await authClient.auth.getUser(accessToken);
    if (authError || !authData.user) return errorResponse("Invalid session.", 401);

    const user = authData.user;
    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const body = await request.json();

    if (body.action === "subscribe") {
      const subscription = body.subscription as PushSubscriptionInput | undefined;
      const endpoint = subscription?.endpoint;
      const p256dh = subscription?.keys?.p256dh;
      const authKey = subscription?.keys?.auth;
      if (typeof endpoint !== "string" || typeof p256dh !== "string" || typeof authKey !== "string") {
        return errorResponse("Invalid push subscription.");
      }
      let endpointUrl: URL;
      try {
        endpointUrl = new URL(endpoint);
      } catch {
        return errorResponse("Invalid push endpoint.");
      }
      const endpointHost = endpointUrl.hostname.toLowerCase();
      const supportedPushHost = endpointUrl.protocol === "https:"
        && (
          endpointHost === "web.push.apple.com"
          || endpointHost === "fcm.googleapis.com"
          || endpointHost === "fcmregistrations.googleapis.com"
          || endpointHost === "push.services.mozilla.com"
          || endpointHost.endsWith(".push.services.mozilla.com")
          || endpointHost.endsWith(".notify.windows.com")
        );
      if (!supportedPushHost) return errorResponse("Unsupported push service endpoint.");

      const { data: membership, error: membershipError } = await admin
        .from("household_members")
        .select("household_id")
        .eq("user_id", user.id)
        .maybeSingle();
      if (membershipError) throw membershipError;
      if (!membership) return errorResponse("Join a family household before enabling notifications.", 409);

      const { error: saveError } = await admin
        .from("care_push_subscriptions")
        .upsert({
          user_id: user.id,
          household_id: membership.household_id,
          endpoint,
          p256dh,
          auth_key: authKey,
          updated_at: new Date().toISOString(),
        }, { onConflict: "endpoint" });
      if (saveError) throw saveError;
      return jsonResponse({ ok: true, message: "Notifications enabled on this device." });
    }

    if (body.action === "unsubscribe") {
      const endpoint = body.endpoint;
      if (typeof endpoint !== "string") return errorResponse("Invalid push endpoint.");
      const { error: deleteError } = await admin
        .from("care_push_subscriptions")
        .delete()
        .eq("user_id", user.id)
        .eq("endpoint", endpoint);
      if (deleteError) throw deleteError;
      return jsonResponse({ ok: true });
    }

    if (body.action !== "task_completed") return errorResponse("Unsupported action.");
    if (typeof body.taskId !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(body.taskDate)) {
      return errorResponse("Invalid completed-task reference.");
    }

    const { data: task, error: taskError } = await admin
      .from("care_tasks")
      .select("id, profile_id, household_id, task_date, label, completed, completed_at, completed_by_user_id")
      .eq("id", body.taskId)
      .eq("task_date", body.taskDate)
      .maybeSingle();
    if (taskError) throw taskError;
    if (!task || !task.completed || task.completed_by_user_id !== user.id) {
      return errorResponse("The task is not a completion made by this account.", 403);
    }
    if (!task.household_id) return errorResponse("This care task is not shared with a household.", 409);

    const { data: membership, error: membershipError } = await admin
      .from("household_members")
      .select("user_id")
      .eq("household_id", task.household_id)
      .eq("user_id", user.id)
      .maybeSingle();
    if (membershipError) throw membershipError;
    if (!membership) return errorResponse("You are no longer a member of this household.", 403);

    const { data: profile, error: profileError } = await admin
      .from("care_profiles")
      .select("id, name, user_id, household_id")
      .eq("id", task.profile_id)
      .maybeSingle();
    if (profileError) throw profileError;
    if (!profile || profile.household_id !== task.household_id) {
      return errorResponse("The care profile does not belong to this household.", 403);
    }

    const { data: ownerPreference, error: preferenceError } = await admin
      .from("sharing_preferences")
      .select("care")
      .eq("user_id", profile.user_id)
      .eq("household_id", task.household_id)
      .maybeSingle();
    if (preferenceError) throw preferenceError;
    if (!ownerPreference?.care) {
      return jsonResponse({
        sent: 0,
        message: "El propietario del cuidado no comparte sus tareas con la familia.",
      });
    }

    const { data: members, error: membersError } = await admin
      .from("household_members")
      .select("user_id")
      .eq("household_id", task.household_id)
      .neq("user_id", user.id);
    if (membersError) throw membersError;
    const recipientIds = (members || []).map((member) => member.user_id);
    if (recipientIds.length === 0) {
      return jsonResponse({ sent: 0, message: "No hay otros miembros en este hogar." });
    }

    const { data: sharedProfiles, error: profilesError } = await admin
      .from("care_profiles")
      .select("id, name, user_id")
      .eq("household_id", task.household_id);
    if (profilesError) throw profilesError;
    const ownerIds = [...new Set((sharedProfiles || []).map((item) => item.user_id))];
    const { data: preferences, error: preferencesError } = ownerIds.length
      ? await admin
        .from("sharing_preferences")
        .select("user_id")
        .eq("household_id", task.household_id)
        .eq("care", true)
        .in("user_id", ownerIds)
      : { data: [], error: null };
    if (preferencesError) throw preferencesError;
    const sharedOwnerIds = new Set((preferences || []).map((item) => item.user_id));
    const visibleProfiles = (sharedProfiles || []).filter((item) => sharedOwnerIds.has(item.user_id));
    const visibleProfileIds = visibleProfiles.map((item) => item.id);

    const { data: completedTasks, error: completedTasksError } = visibleProfileIds.length
      ? await admin
        .from("care_tasks")
        .select("profile_id, label")
        .eq("household_id", task.household_id)
        .eq("task_date", task.task_date)
        .eq("completed", true)
        .in("profile_id", visibleProfileIds)
      : { data: [], error: null };
    if (completedTasksError) throw completedTasksError;

    const profileNames = new Map(visibleProfiles.map((item) => [item.id, item.name]));
    const doneToday = (completedTasks || []).map((item) => {
      const careName = profileNames.get(item.profile_id);
      return careName ? `${careName}: ${item.label}` : item.label;
    });
    const summary = doneToday.slice(0, 5).join(", ");
    const moreCount = Math.max(0, doneToday.length - 5);
    const { data: actorProfile, error: actorProfileError } = await admin
      .from("profiles")
      .select("display_name, username")
      .eq("id", user.id)
      .maybeSingle();
    if (actorProfileError) throw actorProfileError;
    const actorName = actorProfile?.display_name
      || (actorProfile?.username ? `@${actorProfile.username}` : "Un familiar");
    const summaryText = `${summary}${moreCount ? ` y ${moreCount} más` : ""}`;
    const completedDate = new Intl.DateTimeFormat("es-ES", {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    }).format(new Date(`${task.task_date}T12:00:00Z`));
    const notificationBody = `${actorName} ha marcado "${task.label}" como hecha. Completadas hoy (${completedDate}): ${summaryText}.`
      .slice(0, 240);

    const { data: subscriptions, error: subscriptionsError } = await admin
      .from("care_push_subscriptions")
      .select("id, user_id, endpoint, p256dh, auth_key")
      .eq("household_id", task.household_id)
      .in("user_id", recipientIds);
    if (subscriptionsError) throw subscriptionsError;
    if (!subscriptions?.length) {
      return jsonResponse({ sent: 0, message: "Nadie más de la familia ha activado los avisos en su dispositivo." });
    }

    const vapidPublicKey = requiredEnv("VAPID_PUBLIC_KEY");
    const vapidPrivateKey = requiredEnv("VAPID_PRIVATE_KEY");
    const vapidSubject = requiredEnv("VAPID_SUBJECT");
    webpush.setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);
    const tag = `care-${task.id}-${Date.parse(task.completed_at || "") || Date.now()}`;
    const payload = JSON.stringify({
      title: "✅ Tarea Completada",
      body: notificationBody,
      tag,
      url: `./index.html?tab=hogar&careDate=${encodeURIComponent(task.task_date)}&careProfile=${encodeURIComponent(task.profile_id)}&careTask=${encodeURIComponent(task.id)}`,
    });

    const deliveries = await Promise.all(subscriptions.map(async (subscription) => {
      try {
        await webpush.sendNotification({
          endpoint: subscription.endpoint,
          keys: { p256dh: subscription.p256dh, auth: subscription.auth_key },
        }, payload, { TTL: 86400, urgency: "normal" });
        return { subscription, sent: true };
      } catch (sendError) {
        const statusCode = Number((sendError as { statusCode?: number }).statusCode || 0);
        console.error("Push delivery failed.", { statusCode, subscriptionId: subscription.id });
        if (statusCode === 404 || statusCode === 410) {
          const { error: cleanupError } = await admin
            .from("care_push_subscriptions")
            .delete()
            .eq("id", subscription.id);
          if (cleanupError) console.error("Could not remove expired push subscription.", cleanupError);
        }
        return { subscription, sent: false };
      }
    }));

    const sent = deliveries.filter((delivery) => delivery.sent).length;
    const failed = deliveries.length - sent;
    if (failed > 0) {
      return jsonResponse({ sent, failed, message: "Algunos dispositivos no aceptaron el aviso." }, 502);
    }
    return jsonResponse({ sent, message: "Aviso enviado a la familia." });
  } catch (error) {
    console.error("Family care push request failed.", error);
    return errorResponse("No se pudo procesar la notificación familiar.", 500);
  }
});
