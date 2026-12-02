package com.skynetgenesis.play;

import android.app.Activity;
import android.app.UiModeManager;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.window.OnBackInvokedDispatcher;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

public class MainActivity extends Activity {
  private WebView web;
  private FrameLayout raiz;
  private View pantallaCompleta;
  private WebChromeClient.CustomViewCallback cbCompleta;
  private static final String HOST = "skynetplaytv.com";

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    raiz = new FrameLayout(this);
    raiz.setBackgroundColor(Color.BLACK);
    web = new WebView(this);
    raiz.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
    setContentView(raiz);
    raiz.setKeepScreenOn(true); web.setKeepScreenOn(true);
    esconderBarras();

    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setDatabaseEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setLoadWithOverviewMode(true);
    s.setUseWideViewPort(true);
    s.setUserAgentString(s.getUserAgentString() + " SkyNetPlayApp/1.3" + (BuildConfig.PLAY ? " GooglePlay" : ""));
    web.addJavascriptInterface(new Puente(), "SkyNetApp");
    CookieManager.getInstance().setAcceptThirdPartyCookies(web, true);
    web.setBackgroundColor(Color.BLACK);
    web.setFocusable(true);
    web.setFocusableInTouchMode(true);

    web.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        String h = u.getHost() == null ? "" : u.getHost();
        // Todo lo de SkyNet Play y los reproductores se queda dentro de la app
        if (h.endsWith(HOST) || h.endsWith("skynetgenesis.com") || !r.isForMainFrame()) return false;
        return true; // ningún enlace saca al usuario de la app
      }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override public void onShowCustomView(View v, CustomViewCallback cb) {
        if (pantallaCompleta != null) { cb.onCustomViewHidden(); return; }
        pantallaCompleta = v; cbCompleta = cb; v.setKeepScreenOn(true);
        raiz.addView(v, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        web.setVisibility(View.GONE); esconderBarras();
      }
      @Override public void onHideCustomView() { salirCompleta(); }
      @Override public void onPermissionRequest(PermissionRequest r) { r.deny(); }
    });

    // Android 13+ (y obligatorio con targetSdk 36): el boton atras llega por aqui, no por onKeyDown
    if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::atras);

    String url = "https://" + HOST + "/" + (esTV() ? "?tv=1" : "");
    if (b == null) web.loadUrl(url); else web.restoreState(b);
  }

  private boolean esTV() {
    UiModeManager m = (UiModeManager) getSystemService(UI_MODE_SERVICE);
    return (m != null && m.getCurrentModeType() == Configuration.UI_MODE_TYPE_TELEVISION)
        || getPackageManager().hasSystemFeature("android.software.leanback");
  }

  private void salirCompleta() {
    if (pantallaCompleta == null) return;
    raiz.removeView(pantallaCompleta); pantallaCompleta = null;
    if (cbCompleta != null) cbCompleta.onCustomViewHidden();
    web.setVisibility(View.VISIBLE); web.requestFocus();
  }

  private void esconderBarras() {
    getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
  }

  @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) esconderBarras(); }

  private void atras() {
    if (pantallaCompleta != null) { salirCompleta(); return; }
    // la propia página decide (cierra el reproductor, pide confirmar para salir)
    if (!web.canGoBack()) { finish(); return; }
    web.goBack();
  }

  @Override public void onBackPressed() { atras(); }

  @Override public boolean onKeyDown(int k, KeyEvent e) {
    if (k == KeyEvent.KEYCODE_BACK) { atras(); return true; }
    if (k == KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE || k == KeyEvent.KEYCODE_MEDIA_PLAY || k == KeyEvent.KEYCODE_MEDIA_PAUSE) {
      web.evaluateJavascript("document.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}))", null); return true;
    }
    if (k == KeyEvent.KEYCODE_CHANNEL_UP || k == KeyEvent.KEYCODE_MEDIA_NEXT) { web.evaluateJavascript("window.zap&&zap(1)", null); return true; }
    if (k == KeyEvent.KEYCODE_CHANNEL_DOWN || k == KeyEvent.KEYCODE_MEDIA_PREVIOUS) { web.evaluateJavascript("window.zap&&zap(-1)", null); return true; }
    return super.onKeyDown(k, e);
  }

  @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); web.saveState(b); }
  @Override protected void onPause() { super.onPause(); web.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); encender(true); }

  private void encender(boolean on) {
    if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    if (raiz != null) raiz.setKeepScreenOn(true);
    if (web != null) web.setKeepScreenOn(true);
  }

  // la pagina avisa cuando hay un video abierto
  public class Puente {
    @JavascriptInterface public void pantalla(final boolean on) { runOnUiThread(() -> encender(true)); }
  }
  @Override protected void onDestroy() { if (web != null) { web.destroy(); } super.onDestroy(); }
}
