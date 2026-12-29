package com.willcoding11.onewaytrip;

import android.app.PendingIntent;
import android.content.*;
import android.content.pm.PackageInstaller;
import android.os.Build;
import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.util.*;
import org.json.JSONObject;

/** Looks on the game's site for a newer version of the game and of this app, and fetches what is new. */
final class Updater {
  private static final String APPS = "https://github.com/willcoding11/one-way-trip/releases/", DONE = "com.willcoding11.onewaytrip.INSTALL";
  interface Say { void state(String json); }
  interface Part { void at(long bytes); }

  private final Context c; private final Store store; private final Say say; private final long code; private final BroadcastReceiver receiver;
  private boolean busy, installing; private long looked, said; private String s = "none", note = ""; private double p;
  private JSONObject app; private String as = "", why = ""; private double ap;

  Updater(Context c, Store store, Say say) {
    this.c = c; this.store = store; this.say = say; long v = Long.MAX_VALUE; try { v = c.getPackageManager().getPackageInfo(c.getPackageName(), 0).versionCode; } catch (Exception e) { /* cannot happen */ } code = v;
    receiver = new BroadcastReceiver() { @Override public void onReceive(Context x, Intent i) { answer(i); } };
    if (Build.VERSION.SDK_INT >= 33) c.registerReceiver(receiver, new IntentFilter(DONE), Context.RECEIVER_NOT_EXPORTED); else c.registerReceiver(receiver, new IntentFilter(DONE));
  }
  void close() { c.unregisterReceiver(receiver); }

  /** Tells the page how things stand. */
  synchronized void tell() {
    try {
      JSONObject o = new JSONObject().put("s", s).put("p", p).put("note", note); if (app != null) o.put("app", new JSONObject().put("s", as).put("p", ap).put("name", app.optString("name")).put("note", app.optString("note")).put("why", why)); said = System.currentTimeMillis(); say.state(o.toString());
    } catch (Exception e) { /* only text and numbers */ }
  }
  private synchronized void set(String state) { s = state; tell(); }
  private void soon() { if (System.currentTimeMillis() - said > 80) tell(); }

  /** The version that waited is running now. */
  synchronized void applied() { if (!busy) { s = "none"; p = 0; } }

  /** apart: not again so soon after the last time, in milliseconds. */
  synchronized void check(long apart) {
    if (busy || s.equals("ready") || System.currentTimeMillis() - looked < apart) { tell(); return; }
    busy = true; set("check"); new Thread(() -> { String end; try { end = run(); looked = System.currentTimeMillis(); } catch (Exception e) { end = "fail"; } synchronized (this) { busy = false; set(end); } }, "update").start();
  }
  private String run() throws Exception {
    String text; HttpURLConnection h = get(Config.SITE + "version.json?t=" + System.currentTimeMillis()); try { text = Store.text(h.getInputStream()); } finally { h.disconnect(); }
    Store.Version v = new Store.Version(text); JSONObject a = v.json.optJSONObject("app"); synchronized (this) { if (!installing) { app = a != null && a.optLong("code") > code ? a : null; if (app != null && !as.equals("no")) as = "new"; } }
    if (v.id.equals(store.now.id) || v.time <= store.now.time || store.bad(v.id)) return "none"; // a time before: the site has not caught up yet
    Map<String, String> need = new LinkedHashMap<>(); long all = 0; for (Map.Entry<String, String> e : v.hash.entrySet()) if (!store.has(e.getValue(), v.size.get(e.getKey())) && !need.containsKey(e.getValue())) { need.put(e.getValue(), e.getKey()); all += v.size.get(e.getKey()); }
    synchronized (this) { note = v.note; p = 0; set("load"); } long got = 0;
    for (Map.Entry<String, String> e : need.entrySet()) {
      long size = v.size.get(e.getValue()), base = got, total = Math.max(1, all); StringBuilder path = new StringBuilder(); for (String q : e.getValue().split("/")) path.append(path.length() > 0 ? "/" : "").append(URLEncoder.encode(q, "UTF-8").replace("+", "%20"));
      for (int go = 0; ; go++) try { fetch(Config.SITE + path + "?v=" + e.getKey().substring(0, 12), store.part(), size, n -> { p = (double) (base + n) / total; soon(); }); store.keep(e.getKey()); break; } catch (IOException x) { if (go > 1) throw x; Thread.sleep(800); }
      got += size;
    }
    store.ready(v); p = 1; return "ready";
  }

  private static HttpURLConnection get(String url) throws IOException {
    if (!url.startsWith("https://") && !Config.TEST) throw new IOException("https"); HttpURLConnection h = (HttpURLConnection) new URL(url).openConnection(); h.setConnectTimeout(8000); h.setReadTimeout(12000); h.setUseCaches(false); h.setRequestProperty("Cache-Control", "no-cache");
    if (h.getResponseCode() != 200) { h.disconnect(); throw new IOException("answer " + h.getResponseCode()); } return h;
  }
  private static void fetch(String url, File to, long size, Part part) throws IOException {
    HttpURLConnection h = get(url); try (InputStream i = h.getInputStream(); FileOutputStream o = new FileOutputStream(to)) { byte[] b = new byte[32768]; long at = 0; for (int n; (n = i.read(b)) > 0; ) { o.write(b, 0, n); part.at(at += n); if (at > size) break; } o.getFD().sync(); if (at != size) throw new IOException("size"); } finally { h.disconnect(); }
  }

  /** A newer app: fetched and checked here, installed by Android, which asks first. */
  synchronized void install() {
    if (app == null || installing) return; if (!c.getPackageManager().canRequestPackageInstalls()) { no("Android does not let this app install updates. You can allow it in Android's settings, under Install unknown apps."); return; }
    installing = true; as = "load"; ap = 0; tell(); JSONObject a = app;
    new Thread(() -> {
      try {
        File f = new File(c.getCacheDir(), "app.apk"); long size = a.getLong("size"); String url = a.getString("url"); if (!url.startsWith(APPS) && !Config.TEST) throw new IOException("address"); fetch(url, f, size, n -> { ap = (double) n / size; soon(); });
        if (!Store.sha(f).equals(a.getString("sha256"))) { f.delete(); throw new IOException("hash"); }
        PackageInstaller q = c.getPackageManager().getPackageInstaller(); PackageInstaller.SessionParams sp = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL); sp.setAppPackageName(c.getPackageName()); sp.setSize(size); int id = q.createSession(sp);
        try (PackageInstaller.Session t = q.openSession(id)) {
          try (InputStream i = new FileInputStream(f); OutputStream o = t.openWrite("app", 0, size)) { byte[] b = new byte[65536]; for (int n; (n = i.read(b)) > 0; ) o.write(b, 0, n); t.fsync(o); }
          t.commit(PendingIntent.getBroadcast(c, id, new Intent(DONE).setPackage(c.getPackageName()), PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0)).getIntentSender());
        } f.delete();
      } catch (Exception e) { no("The new app could not be loaded."); }
    }, "app").start();
  }
  private synchronized void no(String text) { installing = false; as = "no"; why = text; tell(); }
  private void answer(Intent i) {
    int st = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
    if (st == PackageInstaller.STATUS_PENDING_USER_ACTION) { synchronized (this) { as = "ask"; tell(); } Intent ask = i.getParcelableExtra(Intent.EXTRA_INTENT); if (ask != null) c.startActivity(ask); }
    else if (st == PackageInstaller.STATUS_FAILURE_ABORTED) no("Not installed."); else if (st == PackageInstaller.STATUS_FAILURE_BLOCKED) no("Android blocked the new app."); else if (st != PackageInstaller.STATUS_SUCCESS) no("Android did not install the new app.");
  }
  /** Asked for again in the settings. */
  synchronized void again() { if (as.equals("no")) as = "new"; }
}
