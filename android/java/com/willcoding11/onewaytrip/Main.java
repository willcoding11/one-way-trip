package com.willcoding11.onewaytrip;

import android.Manifest;
import android.app.Activity;
import android.content.*;
import android.content.pm.PackageManager;
import android.graphics.Rect;
import android.media.*;
import android.net.Uri;
import android.os.*;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.*;
import android.webkit.*;
import android.window.OnBackInvokedDispatcher;
import java.io.ByteArrayInputStream;
import java.io.OutputStream;
import java.util.*;

/** The game in a full screen web view. It runs under the address of its website, but every file of it comes from the Store. */
public final class Main extends Activity {
  private static final String HOME = "https://willcoding11.github.io/one-way-trip/"; private static final int INK = 0xff161514, MIC = 1;
  private static final List<Integer> HEAD = Arrays.asList(AudioDeviceInfo.TYPE_WIRED_HEADSET, AudioDeviceInfo.TYPE_WIRED_HEADPHONES, AudioDeviceInfo.TYPE_USB_HEADSET, 26 /* TYPE_BLE_HEADSET */, AudioDeviceInfo.TYPE_BLUETOOTH_SCO, 23 /* TYPE_HEARING_AID */);
  private final Handler main = new Handler(Looper.getMainLooper()); private final Runnable late = this::fail;
  private Store store; private Updater updater; private WebView web; private PermissionRequest mic; private AudioManager audio; private boolean drawn, fresh, front, talking, listening;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b); store = new Store(this); updater = new Updater(this, store, s -> main.post(() -> js("window.owtSay&&owtSay(" + s + ")"))); setVolumeControlStream(AudioManager.STREAM_MUSIC); audio = getSystemService(AudioManager.class);
    Window w = getWindow(); w.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); if (Build.VERSION.SDK_INT >= 28) { WindowManager.LayoutParams a = w.getAttributes(); a.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= 30 ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES; w.setAttributes(a); }
    if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
    WebView.setWebContentsDebuggingEnabled(Config.TEST); web = new WebView(this); web.setBackgroundColor(INK); web.setOverScrollMode(View.OVER_SCROLL_NEVER); web.setVerticalScrollBarEnabled(false); web.setHorizontalScrollBarEnabled(false); web.setHapticFeedbackEnabled(false); web.setOnLongClickListener(v -> web.getHitTestResult().getType() != WebView.HitTestResult.EDIT_TEXT_TYPE);
    WebSettings s = web.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false); s.setTextZoom(100); s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setSupportZoom(false);
    web.setWebViewClient(new Client()); web.setWebChromeClient(new Chrome()); web.addJavascriptInterface(new Bridge(), "OWT"); setContentView(web); bars();
    // the start picture stays until the game has drawn something
    web.getViewTreeObserver().addOnPreDrawListener(new ViewTreeObserver.OnPreDrawListener() { @Override public boolean onPreDraw() { if (!drawn) return false; web.getViewTreeObserver().removeOnPreDrawListener(this); return true; } }); main.postDelayed(this::drawn, 4000);
    run(room(getIntent()));
  }
  private void drawn() { if (drawn) return; drawn = true; getWindow().setBackgroundDrawableResource(R.color.ink); web.invalidate(); }

  /** Starts the newest version that is there. */
  private void run(String room) { fresh |= store.pick(); updater.applied(); load(room); }
  private void load(String room) { web.loadUrl(HOME + (room.isEmpty() ? "" : "?room=" + room)); watch(); }
  /** A new version that has not come up after a while is given back. */
  private void watch() { main.removeCallbacks(late); if (front && !store.proven()) main.postDelayed(late, 45000); }
  private void fail() { main.removeCallbacks(late); if (store.proven()) return; store.fallBack(); fresh = false; load(""); }

  private static String room(Intent i) { String r = null; try { if (i != null && Intent.ACTION_VIEW.equals(i.getAction()) && i.getData() != null) r = i.getData().getQueryParameter("room"); } catch (Exception e) { /* a strange link */ } return clean(r); }
  private static String clean(String r) { return r != null && r.matches("[A-Za-z0-9]{1,12}") ? r : ""; }
  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); String r = room(i); if (!r.isEmpty()) run(r); }

  private void js(String s) { if (web != null) web.evaluateJavascript(s, null); }
  private void back() { web.evaluateJavascript("window.owtBack?owtBack():0", r -> { if (!"1".equals(r)) moveTaskToBack(true); }); }
  @Override public void onBackPressed() { back(); }
  private void bars() {
    Window w = getWindow(); if (Build.VERSION.SDK_INT >= 30) { w.setDecorFitsSystemWindows(false); WindowInsetsController c = w.getDecorView().getWindowInsetsController(); if (c != null) { c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); c.hide(WindowInsets.Type.systemBars()); } }
    else w.getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
  }
  @Override public void onWindowFocusChanged(boolean on) { super.onWindowFocusChanged(on); if (on) bars(); }
  @Override protected void onResume() { super.onResume(); front = true; web.onResume(); watch(); updater.check(60000); }
  @Override protected void onPause() { front = false; main.removeCallbacks(late); web.onPause(); super.onPause(); }
  @Override protected void onDestroy() { main.removeCallbacksAndMessages(null); updater.close(); if (listening) { audio.unregisterAudioRecordingCallback(record); audio.unregisterAudioDeviceCallback(plugs); } if (web != null) { web.destroy(); web = null; } super.onDestroy(); }

  private final class Client extends WebViewClient {
    private final Map<String, String> types = new HashMap<>(); { String[] t = { "html", "text/html", "js", "text/javascript", "css", "text/css", "json", "application/json", "md", "text/plain", "txt", "text/plain", "png", "image/png", "jpg", "image/jpeg", "webp", "image/webp", "svg", "image/svg+xml", "mp3", "audio/mpeg", "ogg", "audio/ogg", "m4a", "audio/mp4", "wav", "audio/wav", "woff2", "font/woff2", "wasm", "application/wasm" }; for (int i = 0; i < t.length; i += 2) types.put(t[i], t[i + 1]); }
    @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) {
      String u = q.getUrl().toString(); if (!u.startsWith(HOME)) return null; String name = q.getUrl().getPath().substring("/one-way-trip/".length()); if (name.isEmpty()) name = "index.html"; Map<String, String> h = new HashMap<>(); h.put("Cache-Control", "no-store");
      String t = types.get(name.substring(name.lastIndexOf('.') + 1)); if (t == null) t = "application/octet-stream";
      try { return new WebResourceResponse(t, t.startsWith("text/") ? "utf-8" : null, 200, "OK", h, store.open(name)); } catch (Exception e) { if (Config.TEST) android.util.Log.w("owt", name, e); return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", h, new ByteArrayInputStream(new byte[0])); }
    }
    @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) {
      Uri u = q.getUrl(); if (u.toString().equals(HOME) || u.toString().startsWith(HOME + "?")) return false;
      if ("https".equals(u.getScheme())) try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (ActivityNotFoundException e) { /* no browser */ } return true;
    }
    @Override public void onPageCommitVisible(WebView v, String u) { v.postVisualStateCallback(1, new WebView.VisualStateCallback() { @Override public void onComplete(long id) { drawn(); } }); }
    @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; }
  }

  /** The microphone, for the game's own page only and nothing but sound. Android asks the player the first time. */
  private final class Chrome extends WebChromeClient {
    @Override public void onPermissionRequest(PermissionRequest q) {
      Uri o = q.getOrigin(); if (!"https".equals(o.getScheme()) || !"willcoding11.github.io".equals(o.getHost()) || o.getPort() != -1 && o.getPort() != 443 || !Arrays.asList(q.getResources()).contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE)) { q.deny(); return; }
      if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) { hear(q, true); return; } if (mic != null) mic.deny(); mic = q; requestPermissions(new String[] { Manifest.permission.RECORD_AUDIO }, MIC);
    }
    /** An error while a new version starts: it gets a little longer to come up, not all the time. */
    @Override public boolean onConsoleMessage(ConsoleMessage m) { if (front && !store.proven() && m.messageLevel() == ConsoleMessage.MessageLevel.ERROR && m.message().startsWith("Uncaught")) { main.removeCallbacks(late); main.postDelayed(late, 8000); } return false; }
    @Override public void onPermissionRequestCanceled(PermissionRequest q) { if (mic == q) mic = null; }
  }
  private void hear(PermissionRequest q, boolean ok) { if (ok) listen(); if (ok) q.grant(new String[] { PermissionRequest.RESOURCE_AUDIO_CAPTURE }); else q.deny(); }

  /** While the microphone is on, the others come from the headset if there is one, otherwise from the loudspeaker, never from the earpiece, and the volume keys are for them. */
  private final AudioManager.AudioRecordingCallback record = new AudioManager.AudioRecordingCallback() { @Override public void onRecordingConfigChanged(List<AudioRecordingConfiguration> l) { boolean on = !l.isEmpty(); if (on == talking) return; talking = on; if (on) { main.postDelayed(Main.this::route, 500); main.postDelayed(Main.this::route, 2500); return; } setVolumeControlStream(AudioManager.STREAM_MUSIC); if (Build.VERSION.SDK_INT >= 31) audio.clearCommunicationDevice(); } };
  private final AudioDeviceCallback plugs = new AudioDeviceCallback() { @Override public void onAudioDevicesAdded(AudioDeviceInfo[] d) { main.postDelayed(Main.this::route, 500); } @Override public void onAudioDevicesRemoved(AudioDeviceInfo[] d) { main.postDelayed(Main.this::route, 500); } };
  private void listen() { if (listening) return; listening = true; audio.registerAudioRecordingCallback(record, main); audio.registerAudioDeviceCallback(plugs, main); }
  @SuppressWarnings("deprecation") private void route() {
    if (!talking || audio.getMode() != AudioManager.MODE_IN_COMMUNICATION) return; setVolumeControlStream(AudioManager.STREAM_VOICE_CALL); // otherwise the voices play like the game's other sounds, and those are never in the earpiece
    if (Build.VERSION.SDK_INT < 31) { boolean head = false; for (AudioDeviceInfo d : audio.getDevices(AudioManager.GET_DEVICES_OUTPUTS)) head |= HEAD.contains(d.getType()); audio.setSpeakerphoneOn(!head); return; }
    AudioDeviceInfo best = null; int rank = 99; for (AudioDeviceInfo d : audio.getAvailableCommunicationDevices()) { int n = d.getType() == AudioDeviceInfo.TYPE_BUILTIN_SPEAKER ? 50 : HEAD.indexOf(d.getType()); if (n >= 0 && n < rank) { rank = n; best = d; } } if (best != null) audio.setCommunicationDevice(best);
  }
  @Override public void onRequestPermissionsResult(int code, String[] names, int[] got) { super.onRequestPermissionsResult(code, names, got); if (code != MIC || mic == null) return; PermissionRequest q = mic; mic = null; hear(q, got.length > 0 && got[0] == PackageManager.PERMISSION_GRANTED); }

  /** What the page can ask for (src/app.js). */
  private final class Bridge {
    /** The page is up. True: it is a new version. */
    @JavascriptInterface public boolean hello() { boolean f = fresh; fresh = false; updater.tell(); return f; }
    @JavascriptInterface public void started() { main.post(() -> { main.removeCallbacks(late); store.good(); }); }
    @JavascriptInterface public void failed() { main.post(Main.this::fail); }
    @JavascriptInterface public double version() { return store.now.time; }
    @JavascriptInterface public void check() { updater.again(); updater.check(8000); }
    @JavascriptInterface public void apply(String room) { main.post(() -> run(clean(room))); }
    @JavascriptInterface public void install() { updater.install(); }
    @JavascriptInterface public void leave() { main.post(() -> moveTaskToBack(true)); }
    /** In flight the edges under the thumbs belong to the game, not to the back gesture. */
    @JavascriptInterface public void flying(boolean on) { main.post(() -> { if (Build.VERSION.SDK_INT < 29 || web == null) return; int w = web.getWidth(), h = web.getHeight(), e = (int) (56 * getResources().getDisplayMetrics().density); web.setSystemGestureExclusionRects(on ? Arrays.asList(new Rect(0, h / 3, e, h), new Rect(w - e, h / 3, w, h)) : Collections.<Rect>emptyList()); }); }
    @JavascriptInterface public void share(String text) { main.post(() -> startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text), null))); }
    @JavascriptInterface public void copy(String text) { main.post(() -> getSystemService(ClipboardManager.class).setPrimaryClip(ClipData.newPlainText("One Way Trip", text))); }
    @JavascriptInterface public String paste() { try { ClipData d = getSystemService(ClipboardManager.class).getPrimaryClip(); return d == null || d.getItemCount() == 0 ? "" : String.valueOf(d.getItemAt(0).coerceToText(Main.this)); } catch (Exception e) { return ""; } }
    /** A video of a flight (src/export.js) goes into the gallery piece by piece. It shows there when it is whole. Ready: nothing, or why it cannot be. */
    @JavascriptInterface public String clipReady() { return Build.VERSION.SDK_INT < 29 ? "Saving videos needs Android 10 or newer." : ""; }
    @JavascriptInterface public boolean clipStart(String name) {
      clipStop(); if (Build.VERSION.SDK_INT < 29) return false; ContentValues v = new ContentValues(); v.put(MediaStore.MediaColumns.DISPLAY_NAME, name); v.put(MediaStore.MediaColumns.MIME_TYPE, "video/mp4"); v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_MOVIES + "/One Way Trip"); v.put(MediaStore.MediaColumns.IS_PENDING, 1);
      try { part = getContentResolver().insert(MediaStore.Video.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY), v); out = getContentResolver().openOutputStream(part); return out != null; } catch (Exception e) { clipStop(); return false; }
    }
    @JavascriptInterface public boolean clipPart(String s) { try { out.write(Base64.decode(s, Base64.DEFAULT)); return true; } catch (Exception e) { return false; } }
    @JavascriptInterface public boolean clipEnd() { try { out.close(); out = null; ContentValues v = new ContentValues(); v.put(MediaStore.MediaColumns.IS_PENDING, 0); getContentResolver().update(part, v, null, null); clip = part; part = null; return true; } catch (Exception e) { clipStop(); return false; } }
    @JavascriptInterface public void clipStop() { try { if (out != null) out.close(); } catch (Exception e) { /* no room left */ } out = null; if (part != null) try { getContentResolver().delete(part, null, null); } catch (Exception e) { /* gone already */ } part = null; }
    @JavascriptInterface public void clipShare() { Uri u = clip; if (u == null) return; Intent i = new Intent(Intent.ACTION_SEND).setType("video/mp4").putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION); i.setClipData(ClipData.newRawUri("One Way Trip", u)); main.post(() -> startActivity(Intent.createChooser(i, null))); }
    /** Android lets the app it is pasted into read the video. False: it is not there any more. */
    @JavascriptInterface public boolean clipCopy() { try { getContentResolver().openFileDescriptor(clip, "r").close(); getSystemService(ClipboardManager.class).setPrimaryClip(ClipData.newUri(getContentResolver(), "One Way Trip", clip)); return true; } catch (Exception e) { return false; } }
    private Uri part, clip; private OutputStream out;
  }
}
