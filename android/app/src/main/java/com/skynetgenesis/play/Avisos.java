package com.skynetgenesis.play;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;

/** Revisa skynetplaytv.com/novedades.json cada 12 horas y avisa si hay algo nuevo. */
public class Avisos extends JobService {
  static final int JOB = 7001;
  static final String CANAL = "novedades";

  static void programar(Context c) {
    JobScheduler js = (JobScheduler) c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
    if (js == null) return;
    for (JobInfo j : js.getAllPendingJobs()) if (j.getId() == JOB) return;
    JobInfo info = new JobInfo.Builder(JOB, new ComponentName(c, Avisos.class))
        .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
        .setPeriodic(12L * 60 * 60 * 1000)
        .setPersisted(false)
        .build();
    js.schedule(info);
  }

  @Override public boolean onStartJob(JobParameters p) {
    new Thread(() -> { try { revisar(this); } catch (Exception e) {} jobFinished(p, false); }).start();
    return true;
  }
  @Override public boolean onStopJob(JobParameters p) { return true; }

  static void revisar(Context c) throws Exception {
    HttpURLConnection h = (HttpURLConnection) new URL("https://skynetplaytv.com/novedades.json?t=" + System.currentTimeMillis()).openConnection();
    h.setConnectTimeout(15000); h.setReadTimeout(15000);
    StringBuilder sb = new StringBuilder();
    try (BufferedReader r = new BufferedReader(new InputStreamReader(h.getInputStream(), "UTF-8"))) { String l; while ((l = r.readLine()) != null) sb.append(l); }
    JSONArray items = new JSONObject(sb.toString()).getJSONArray("items");
    if (items.length() == 0) return;
    JSONObject n = items.getJSONObject(0);
    String id = n.optString("id");
    SharedPreferences sp = c.getSharedPreferences("avisos", MODE_PRIVATE);
    String visto = sp.getString("visto", null);
    sp.edit().putString("visto", id).apply();
    if (visto == null || visto.equals(id)) return; // primera vez: solo guarda, no avisa
    NotificationManager nm = (NotificationManager) c.getSystemService(NOTIFICATION_SERVICE);
    if (Build.VERSION.SDK_INT >= 26) nm.createNotificationChannel(new NotificationChannel(CANAL, "Novedades", NotificationManager.IMPORTANCE_DEFAULT));
    Intent i = new Intent(c, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
    PendingIntent pi = PendingIntent.getActivity(c, 0, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, CANAL) : new Notification.Builder(c);
    b.setSmallIcon(R.mipmap.ic_launcher).setContentTitle(n.optString("t", "Nuevo en SkyNet Play"))
     .setContentText(n.optString("m", "")).setStyle(new Notification.BigTextStyle().bigText(n.optString("m", "")))
     .setContentIntent(pi).setAutoCancel(true);
    nm.notify(1, b.build());
  }
}
