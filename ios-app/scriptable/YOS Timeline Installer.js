// Variables used by Scriptable.
// icon-color: blue; icon-glyph: arrow-down-circle;
// YOS_SCRIPT_NAME: YOS Timeline Installer
// Existing legacy entry delegates to the guarded official installer, not a second distribution engine.
const a=new Alert();
a.title="YOS Timeline Auto 導入";
a.message="既存のYOS Common Installerで正式名のまま安全に導入・更新します。こちらではファイルを変更しません。";
a.addAction("共通インストーラーを開く");a.addCancelAction("中止");
try{if(await a.presentAlert()===0)Safari.open("https://open.scriptable.app/run/YOS%20Common%20Installer?script=timeline-auto");}
finally{Script.complete();}
