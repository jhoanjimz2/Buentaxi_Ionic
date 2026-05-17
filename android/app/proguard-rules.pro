# === CAPACITOR ===
-keep class com.getcapacitor.** { *; }
-keepclassmembers class com.getcapacitor.** { *; }

# === CORDOVA (plugins legacy) ===
-keep class org.apache.cordova.** { *; }
-dontwarn org.apache.cordova.**

# === PLUGINS ===
-keep class ** implements com.getcapacitor.Plugin { *; }

# === GOOGLE / FIREBASE (si usas alguno) ===
-keep class com.google.firebase.** { *; }
-dontwarn com.google.firebase.**

# === WEBVIEW ===
-keep class android.webkit.** { *; }
