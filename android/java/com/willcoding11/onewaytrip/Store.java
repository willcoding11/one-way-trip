package com.willcoding11.onewaytrip;

import android.content.Context;
import android.content.SharedPreferences;
import android.content.res.AssetManager;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;
import org.json.JSONArray;
import org.json.JSONObject;

/** The game's files: the ones inside the app, and newer ones by their hash. A version is a list of names with hashes; the running one is switched only as a whole. */
final class Store {
  /** One version of the game. */
  static final class Version {
    final String id, note; final long time; final Map<String, String> hash = new HashMap<>(); final Map<String, Long> size = new HashMap<>(); final JSONObject json;
    Version(String text) throws Exception {
      json = new JSONObject(text); id = json.getString("id"); time = json.getLong("time"); note = json.optString("note"); if (!id.matches("[0-9a-f]{6,64}")) throw new IOException("id");
      JSONObject f = json.getJSONObject("files");
      for (Iterator<String> i = f.keys(); i.hasNext(); ) { String k = i.next(); JSONArray a = f.getJSONArray(k); String h = a.getString(0); if (!h.matches("[0-9a-f]{64}")) throw new IOException("hash"); hash.put(k, h); size.put(k, a.getLong(1)); }
      if (!hash.containsKey("index.html") || !hash.containsKey("game.js")) throw new IOException("files");
    }
  }

  private final AssetManager assets; private final SharedPreferences p; private final File blobs, versions;
  private final Map<String, String> inside = new HashMap<>(); // hash to the name in the app
  final Version bundled; volatile Version now;

  Store(Context c) {
    assets = c.getAssets(); p = c.getSharedPreferences("game", 0); blobs = new File(c.getFilesDir(), "blobs"); versions = new File(c.getFilesDir(), "versions"); blobs.mkdirs(); versions.mkdirs();
    try { bundled = new Version(text(assets.open("version.json"))); } catch (Exception e) { throw new IllegalStateException(e); }
    for (Map.Entry<String, String> e : bundled.hash.entrySet()) inside.put(e.getValue(), e.getKey());
    now = bundled;
  }

  /** Picks the version to run: a complete newer one that waits, otherwise the last one. One that did not come up twice is out. True: just updated. */
  synchronized boolean pick() {
    Version cur = load(p.getString("cur", "")), next = load(p.getString("next", "")); boolean fresh = false;
    if (cur == null || cur.time <= bundled.time) cur = bundled;
    if (next != null && next.time > cur.time) { p.edit().putString("prev", cur == bundled ? "" : cur.id).putString("cur", next.id).putString("next", "").putInt("tries", 0).commit(); cur = next; fresh = true; }
    now = cur;
    if (!proven()) { int n = p.getInt("tries", 0) + 1; p.edit().putInt("tries", n).commit(); if (n > 2) { fallBack(); fresh = false; } }
    return fresh;
  }
  synchronized void good() { p.edit().putString("good", now.id).putInt("tries", 0).apply(); }
  boolean proven() { return now == bundled || now.id.equals(p.getString("good", "")); }
  boolean bad(String id) { return p.getStringSet("bad", Collections.<String>emptySet()).contains(id); }
  /** Back to the version before, and never again to this one. */
  synchronized void fallBack() {
    if (now == bundled) return; Set<String> b = new HashSet<>(p.getStringSet("bad", Collections.<String>emptySet())); b.add(now.id); Version v = load(p.getString("prev", "")); if (v == null || b.contains(v.id) || v.time <= bundled.time) v = bundled;
    p.edit().putStringSet("bad", b).putString("cur", v == bundled ? "" : v.id).putString("prev", "").putInt("tries", 0).commit(); now = v;
  }

  private Version load(String id) {
    if (id.isEmpty() || bad(id)) return null;
    try { Version v = new Version(text(new FileInputStream(new File(versions, id)))); for (Map.Entry<String, String> e : v.hash.entrySet()) if (!has(e.getValue(), v.size.get(e.getKey()))) return null; return v; } catch (Exception e) { return null; }
  }
  boolean has(String hash, long size) { File f = new File(blobs, hash); return inside.containsKey(hash) || f.exists() && f.length() == size; }
  InputStream open(String name) throws IOException {
    String h = now.hash.get(name); if (h == null) throw new FileNotFoundException(name); String in = inside.get(h); return in != null ? assets.open("www/" + in) : new FileInputStream(new File(blobs, h));
  }

  File part() { return new File(blobs, "part"); }
  /** The downloaded part becomes a file of the game, if it is what it should be. */
  void keep(String hash) throws Exception { if (!sha(part()).equals(hash)) { part().delete(); throw new IOException("hash"); } if (!part().renameTo(new File(blobs, hash))) throw new IOException("rename"); }
  /** All files are there: runs from the next pick on. */
  synchronized void ready(Version v) throws IOException {
    File t = new File(versions, "part"); try (FileOutputStream o = new FileOutputStream(t)) { o.write(v.json.toString().getBytes(StandardCharsets.UTF_8)); o.getFD().sync(); } if (!t.renameTo(new File(versions, v.id))) throw new IOException("rename"); p.edit().putString("next", v.id).commit(); tidy();
  }
  private void tidy() {
    Set<String> ids = new HashSet<>(Arrays.asList(now.id, p.getString("cur", ""), p.getString("prev", ""), p.getString("next", ""))), keep = new HashSet<>(now.hash.values());
    for (String id : ids) { Version v = load(id); if (v != null) keep.addAll(v.hash.values()); }
    for (File f : versions.listFiles()) if (!ids.contains(f.getName())) f.delete(); for (File f : blobs.listFiles()) if (!keep.contains(f.getName())) f.delete();
  }

  static String sha(File f) throws Exception {
    MessageDigest d = MessageDigest.getInstance("SHA-256"); try (InputStream i = new FileInputStream(f)) { byte[] b = new byte[65536]; for (int n; (n = i.read(b)) > 0; ) d.update(b, 0, n); }
    StringBuilder s = new StringBuilder(); for (byte x : d.digest()) s.append(String.format("%02x", x)); return s.toString();
  }
  static String text(InputStream in) throws IOException { try (InputStream i = in) { ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[16384]; for (int n; (n = i.read(b)) > 0; ) { o.write(b, 0, n); if (o.size() > 4000000) throw new IOException("size"); } return o.toString("UTF-8"); } }
}
