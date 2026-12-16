package com.saranspeedways.connect;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.AlertDialog;
import android.app.DownloadManager;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.net.http.SslError;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.CookieManager;
import android.webkit.SslErrorHandler;
import android.webkit.URLUtil;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout;

public class MainActivity extends Activity {
    private static final String ENTRY = BuildConfig.SITE_URL + "/app";
    private static final int FILE_REQUEST = 42;
    private WebView web;
    private SwipeRefreshLayout swipe;
    private LinearLayout errorPanel;
    private TextView errorMessage;
    private ProgressBar progress;
    private ValueCallback<Uri[]> fileCallback;
    private boolean loadFailed;
    private String retryUrl = ENTRY;

    @SuppressLint("SetJavaScriptEnabled")
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Color.rgb(16,44,70));
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.ime());
                v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
            } else v.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(), insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            return insets;
        });
        LinearLayout bar = new LinearLayout(this);
        bar.setGravity(Gravity.CENTER_VERTICAL);
        bar.setPadding(dp(16),0,dp(8),0);
        TextView brand = new TextView(this);
        brand.setText("SARAN CONNECT");
        brand.setTextColor(Color.WHITE);
        brand.setTextSize(14);
        brand.setTypeface(null,android.graphics.Typeface.BOLD);
        bar.addView(brand,new LinearLayout.LayoutParams(0,dp(48),1));
        brand.setGravity(Gravity.CENTER_VERTICAL);
        Button refresh = new Button(this);
        refresh.setText("↻"); refresh.setTextSize(25); refresh.setTextColor(Color.WHITE);
        refresh.setBackgroundColor(Color.TRANSPARENT); refresh.setContentDescription("Refresh page");
        refresh.setOnClickListener(v -> reload());
        bar.addView(refresh,new LinearLayout.LayoutParams(dp(52),dp(48)));
        root.addView(bar);
        progress = new ProgressBar(this,null,android.R.attr.progressBarStyleHorizontal);
        root.addView(progress,new LinearLayout.LayoutParams(-1,dp(3)));
        FrameLayout content = new FrameLayout(this);
        root.addView(content,new LinearLayout.LayoutParams(-1,0,1));
        swipe = new SwipeRefreshLayout(this);
        swipe.setColorSchemeColors(Color.rgb(16,44,70));
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(244,246,249));
        swipe.addView(web,new FrameLayout.LayoutParams(-1,-1));
        swipe.setOnChildScrollUpCallback((parent,child) -> web.canScrollVertically(-1));
        swipe.setOnRefreshListener(this::reload);
        content.addView(swipe,new FrameLayout.LayoutParams(-1,-1));
        errorPanel = new LinearLayout(this);
        errorPanel.setOrientation(LinearLayout.VERTICAL);
        errorPanel.setGravity(Gravity.CENTER);
        errorPanel.setPadding(dp(28),dp(28),dp(28),dp(28));
        errorPanel.setBackgroundColor(Color.rgb(244,246,249));
        errorMessage = new TextView(this);
        errorMessage.setTextColor(Color.rgb(16,44,70)); errorMessage.setTextSize(19);
        errorMessage.setGravity(Gravity.CENTER);
        errorPanel.addView(errorMessage);
        Button retry = new Button(this); retry.setText("Try again"); retry.setOnClickListener(v -> reload());
        errorPanel.addView(retry);
        errorPanel.setVisibility(View.GONE);
        content.addView(errorPanel,new FrameLayout.LayoutParams(-1,-1));
        setContentView(root);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSafeBrowsingEnabled(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setUserAgentString(settings.getUserAgentString()+" SaranAndroid/1.0");
        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web,false);
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                if (!request.isForMainFrame()) return !NavigationPolicy.internal(request.getUrl().toString(),BuildConfig.SITE_URL);
                String url=request.getUrl().toString();
                if (NavigationPolicy.internal(url,BuildConfig.SITE_URL)) {
                    String path=request.getUrl().getPath();
                    if ("/".equals(path) || "/login".equals(path) || "/customer/login".equals(path) || "/employee/login".equals(path) || "/admin/login".equals(path)) {
                        web.loadUrl(ENTRY); return true;
                    }
                    return false;
                }
                if (NavigationPolicy.external(url)) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(url))); }
                    catch (ActivityNotFoundException e) { toast("No app is available to open this link."); }
                }
                return true;
            }
            @Override public void onPageStarted(WebView view,String url,android.graphics.Bitmap icon) {
                loadFailed=false; errorPanel.setVisibility(View.GONE); progress.setVisibility(View.VISIBLE);
                if (NavigationPolicy.internal(url,BuildConfig.SITE_URL)) retryUrl=url;
            }
            @Override public void onPageFinished(WebView view,String url) {
                swipe.setRefreshing(false); progress.setVisibility(View.GONE);
                CookieManager.getInstance().flush();
                if (!loadFailed) errorPanel.setVisibility(View.GONE);
                if (ENTRY.equals(url) || (BuildConfig.SITE_URL+"/admin/dashboard").equals(url) || (BuildConfig.SITE_URL+"/employee/dashboard").equals(url)) view.clearHistory();
            }
            @Override public void onReceivedError(WebView view,WebResourceRequest request,WebResourceError error) {
                if (request.isForMainFrame()) showError("Unable to connect.\nCheck your internet connection and try again.");
            }
            @Override public void onReceivedHttpError(WebView view,WebResourceRequest request,WebResourceResponse response) {
                if (request.isForMainFrame() && response.getStatusCode()>=400) showError("This page is temporarily unavailable.\nPlease try again shortly.");
            }
            @Override public void onReceivedSslError(WebView view,SslErrorHandler handler,SslError error) {
                handler.cancel(); showError("A secure connection could not be established.\nCheck your device date and internet connection.");
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onProgressChanged(WebView view,int value) { progress.setProgress(value); }
            @Override public boolean onShowFileChooser(WebView view,ValueCallback<Uri[]> callback,FileChooserParams params) {
                if (fileCallback!=null) fileCallback.onReceiveValue(null);
                fileCallback=callback;
                try { startActivityForResult(params.createIntent(),FILE_REQUEST); }
                catch (ActivityNotFoundException e) { fileCallback.onReceiveValue(null); fileCallback=null; toast("No file picker is available."); }
                return true;
            }
        });
        web.setDownloadListener((url,ua,disposition,mime,length) -> {
            if (!NavigationPolicy.internal(url,BuildConfig.SITE_URL)) { toast("Download blocked: untrusted source."); return; }
            try {
                String filename=URLUtil.guessFileName(url,disposition,mime).replaceAll("[^a-zA-Z0-9._-]","_");
                DownloadManager.Request request=new DownloadManager.Request(Uri.parse(url));
                String cookie=CookieManager.getInstance().getCookie(url);
                if (cookie!=null) request.addRequestHeader("Cookie",cookie);
                request.addRequestHeader("User-Agent",settings.getUserAgentString());
                request.setMimeType(mime); request.setTitle(filename);
                request.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
                request.setDestinationInExternalFilesDir(MainActivity.this,Environment.DIRECTORY_DOWNLOADS,filename);
                ((DownloadManager)getSystemService(DOWNLOAD_SERVICE)).enqueue(request);
                toast("Download started. Open it from the download notification.");
            } catch (RuntimeException e) { toast("Unable to download this document."); }
        });
        if (Build.VERSION.SDK_INT >= 33)
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT,this::goBack);
        // Always enter through the authenticated app gateway, never the marketing home page.
        web.loadUrl(ENTRY);
    }
    private int dp(int value) { return Math.round(value*getResources().getDisplayMetrics().density); }
    private void toast(String message) { Toast.makeText(this,message,Toast.LENGTH_LONG).show(); }
    private void showError(String message) {
        loadFailed=true; swipe.setRefreshing(false); progress.setVisibility(View.GONE);
        errorMessage.setText(message); errorPanel.setVisibility(View.VISIBLE);
    }
    private void reload() { errorPanel.setVisibility(View.GONE); web.loadUrl(retryUrl); }
    private void goBack() {
        if (web.canGoBack()) web.goBack();
        else new AlertDialog.Builder(this).setTitle("Close Saran Connect?").setMessage("Your session will be available when you return.").setPositiveButton("Close",(d,w)->finish()).setNegativeButton("Stay",null).show();
    }
    @SuppressWarnings("deprecation") @Override public void onBackPressed() { goBack(); }
    @Override protected void onActivityResult(int request,int result,Intent data) {
        super.onActivityResult(request,result,data);
        if (request==FILE_REQUEST && fileCallback!=null) {
            fileCallback.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result,data)); fileCallback=null;
        }
    }
    @Override protected void onPause() { super.onPause(); web.onPause(); CookieManager.getInstance().flush(); }
    @Override protected void onResume() { super.onResume(); if(web!=null)web.onResume(); }
    @Override protected void onDestroy() {
        if(fileCallback!=null)fileCallback.onReceiveValue(null);
        web.stopLoading(); web.destroy(); super.onDestroy();
    }
}
