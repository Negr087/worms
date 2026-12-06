package app.wormstr;

import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.Locale;

/**
 * Actualización dentro de la app: baja el APK de la versión nueva, comprueba que sea exactamente el publicado
 * (SHA-256 del evento de Zapstore) y que esté firmado con la misma clave que la app instalada, y abre el
 * instalador de Android (el mismo cartel "¿Querés actualizar esta app?" que usa Zapstore).
 */
@CapacitorPlugin(name = "Updater")
public class UpdaterPlugin extends Plugin {

    private static final String APK_URL_PREFIX = "https://github.com/Negr087/worms/releases/download/";
    private volatile boolean busy = false;

    /** true si Android ya deja que Wormstr instale actualizaciones. */
    @PluginMethod
    public void canInstall(PluginCall call) {
        JSObject r = new JSObject();
        r.put("value", getContext().getPackageManager().canRequestPackageInstalls());
        call.resolve(r);
    }

    /** Abre el ajuste "Instalar apps desconocidas" de Wormstr. */
    @PluginMethod
    public void openSettings(PluginCall call) {
        Intent i = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getContext().getPackageName()));
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(i);
        call.resolve();
    }

    /** install({url, sha256}): resuelve {status: "installing" | "permission"}; avisa el avance con el evento "progress". */
    @PluginMethod
    public void install(PluginCall call) {
        final String url = call.getString("url", "");
        final String sha = call.getString("sha256", "").toLowerCase(Locale.ROOT);
        if (!url.startsWith(APK_URL_PREFIX) || !sha.matches("[0-9a-f]{64}")) { call.reject("bad-args"); return; }
        if (busy) { call.reject("busy"); return; }
        busy = true;
        new Thread(() -> {
            try {
                File dir = new File(getContext().getCacheDir(), "update");
                if (!dir.exists() && !dir.mkdirs()) throw new Exception("mkdir");
                File apk = new File(dir, "wormstr-update.apk");
                // si ya está bajado (por ejemplo, volvió de dar el permiso) no se baja de nuevo
                if (!apk.exists() || !sha.equals(sha256(apk))) {
                    download(url, apk);
                    if (!sha.equals(sha256(apk))) { apk.delete(); throw new Exception("hash"); }
                }
                if (!sameSigner(apk)) { apk.delete(); throw new Exception("signer"); }
                JSObject r = new JSObject();
                if (!getContext().getPackageManager().canRequestPackageInstalls()) {
                    r.put("status", "permission");
                    call.resolve(r);
                    return;
                }
                Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", apk);
                Intent i = new Intent(Intent.ACTION_VIEW);
                i.setDataAndType(uri, "application/vnd.android.package-archive");
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(i);
                r.put("status", "installing");
                call.resolve(r);
            } catch (Exception e) {
                call.reject(e.getMessage() == null ? "error" : e.getMessage());
            } finally {
                busy = false;
            }
        }).start();
    }

    private void download(String src, File out) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(src).openConnection();
        c.setInstanceFollowRedirects(true);
        c.setConnectTimeout(15000);
        c.setReadTimeout(30000);
        try {
            if (c.getResponseCode() != 200) throw new Exception("http " + c.getResponseCode());
            long total = c.getContentLengthLong(), got = 0;
            int lastPct = -1;
            try (InputStream in = c.getInputStream(); FileOutputStream fo = new FileOutputStream(out)) {
                byte[] buf = new byte[64 * 1024];
                int n;
                while ((n = in.read(buf)) > 0) {
                    fo.write(buf, 0, n);
                    got += n;
                    if (got > 100L * 1024 * 1024) throw new Exception("too-big");
                    int pct = total > 0 ? (int) (got * 100 / total) : -1;
                    if (pct != lastPct) {
                        lastPct = pct;
                        JSObject p = new JSObject();
                        p.put("pct", pct);
                        notifyListeners("progress", p);
                    }
                }
            }
        } finally {
            c.disconnect();
        }
    }

    private static String sha256(File f) throws Exception {
        MessageDigest md = MessageDigest.getInstance("SHA-256");
        try (FileInputStream in = new FileInputStream(f)) {
            byte[] buf = new byte[64 * 1024];
            int n;
            while ((n = in.read(buf)) > 0) md.update(buf, 0, n);
        }
        StringBuilder sb = new StringBuilder();
        for (byte b : md.digest()) sb.append(String.format(Locale.ROOT, "%02x", b));
        return sb.toString();
    }

    /** El APK bajado tiene que ser de Wormstr y estar firmado con la misma clave que la app instalada. */
    @SuppressWarnings("deprecation")
    private boolean sameSigner(File apk) throws Exception {
        PackageManager pm = getContext().getPackageManager();
        String pkg = getContext().getPackageName();
        Signature[] a, b;
        PackageInfo neu;
        if (Build.VERSION.SDK_INT >= 28) {
            PackageInfo mine = pm.getPackageInfo(pkg, PackageManager.GET_SIGNING_CERTIFICATES);
            neu = pm.getPackageArchiveInfo(apk.getPath(), PackageManager.GET_SIGNING_CERTIFICATES);
            if (neu == null || mine.signingInfo == null || neu.signingInfo == null) return false;
            a = mine.signingInfo.getApkContentsSigners();
            b = neu.signingInfo.getApkContentsSigners();
        } else {
            a = pm.getPackageInfo(pkg, PackageManager.GET_SIGNATURES).signatures;
            neu = pm.getPackageArchiveInfo(apk.getPath(), PackageManager.GET_SIGNATURES);
            if (neu == null) return false;
            b = neu.signatures;
        }
        if (!pkg.equals(neu.packageName) || a == null || b == null || a.length == 0 || a.length != b.length) return false;
        for (int i = 0; i < a.length; i++) if (!a[i].equals(b[i])) return false;
        return true;
    }
}
