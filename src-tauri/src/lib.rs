// SúperLista — shell Tauri. Toda la lógica vive en el frontend; los datos
// se guardan en el almacenamiento local del WebView. Sin red, sin comandos.
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .run(tauri::generate_context!())
        .expect("error al ejecutar SúperLista");
}
