(function(root){
"use strict";
const models = Object.freeze({
 "Happy Wan": {min:2,max:45,ref:"Use the approved group or solo image as START IMAGE in frame mode; do not combine start/end images with additional reference media in the same Happy Wan request. If individual avatar portraits or Elements are essential, use supported reference mode instead, with the approved group picture and assigned avatar references, without claiming the exact first frame."},
 "Kling 4.0": {min:3,max:30,ref:"Use the approved start image in image-to-video mode. Additional image inputs in this mode can be interpreted as middle frames; do not insert portrait images as middle frames. If independent identity references are needed, use reference-to-video mode if supported and align each image or Element to its role."},
 "Seedance 2.6": {min:4,max:30,ref:"Use supported omni-reference mode, assigning the approved start image specifically as start_image where the interface exposes that role, and other avatar portraits as separate identity references. If the interface cannot combine these roles, use the approved start frame alone or select a verified reference mode."},
 "Gemini Omni Flash 1.2": {provider:"Google Flow",min:3,max:15,ref:"In Google Flow choose Video > Frames for an exact approved start or end frame (web), OR Ingredients for named character images and an optional short, user-owned motion reference where supported. Assign references to specific roles; do not imply hidden identity tokens or exact first-frame control when using Ingredients. 9:16 or 16:9 only; verify account, regional access, resolution and credits. Test rhythm, anatomy, foot contact and character consistency with a short simple dance before attempting a complex canon. Precise beat sync or copied choreography is not guaranteed."}
});
const value=(x,fallback="")=>String(x??"").trim()||fallback;
function actors(d){
 const visible=Math.max(1,Math.floor(Number(d.visible)||1)),active=Math.max(1,Math.min(visible,Math.floor(Number(d.active)||1)));
 const mapping=visible>1? value(d.mapping,"Assign each person a unique, non-overlapping position from the camera's perspective; keep all identities distinct."): "Single dancer; identity comes from their own reference.";
 return {visible,active,mapping,formation:active>1?value(d.formation,"Choose a suitable formation"):"Solo"};
}
function startPrompt(d){
 if(!["Nano Banana 3","Seedream 5.5"].includes(d.startImage))return "";
 const a=actors(d); const style=value(d.style)==="Eigener Tanzstil"?value(d.custom,"the chosen style"):value(d.style,"the chosen dance style");
 return [
 "IMAGE MODEL: "+d.startImage+" | Output one still start frame, not video.",
 "PURPOSE & IDENTITY: Create an authentic photographic start frame for a "+style+" choreography. Exactly "+a.visible+" visible person(s), of whom "+a.active+" are active dancer(s). Use supplied avatar portraits or saved identity Elements only when supported; assign each reference to exactly its own person. Do not merge faces, bodies, or garments. Preserve distinctive facial features and natural skin texture. If no references are available, use distinct consistent original subjects, never claim likeness.",
 "CAST & POSITIONS: "+a.mapping+" | Formation for the dance: "+a.formation+". Start in a stable, grounded, dance-ready pose. Any inactive characters remain clearly separate from the active dancers.",
 "WARDROBE & SET: "+value(d.visuals,"Select distinctive coordinated dancewear with clear individual silhouettes, secure footwear and freedom of movement.")+" | "+value(d.look,"A sufficiently spacious, uncluttered dance location; choose motivated, directional light and natural shadows that suit the dance, rather than a generic glossy studio aesthetic.")+" | Vibe: "+value(d.vibe,"confident")+"; energy: "+value(d.energy,"medium")+".",
 "CAMERA & COMPOSITION: "+value(d.aspect,"9:16")+"; wide full-body composition, camera level and stable. Show each subject completely from head to shoes with an unobstructed floor and movement margin on all sides. Give dancers clear negative space between arms and bodies; no cropping or hidden feet. Use plausible perspective, natural exposure, realistic directional light and depth.",
 "QUALITY & CONSTRAINTS: Exactly "+a.visible+" people, no extra bodies or limbs, no duplicate identities, no fused hands, no text or graphics, no plastic skin, no artificial beauty smoothing. Preserve consistent outfits, shoes, hair and lighting. Prioritise anatomical and spatial continuity over decorative effects. Deliver one clean high-quality frame suitable for animation."
 ].join("\n\n");
}
// The existing authenticated prompt RPC accepts this stable legacy model ID.
function serverInputs(d){
 return {...d, model: d.model==="Gemini Omni Flash 1.2" ? "Omni Flash 1.2" : d.model};
}
function dancePrompt(server,d){
 const a=actors(d),model=models[d.model];
 const omni=d.model==="Gemini Omni Flash 1.2";
 const knownProvider=model?.provider||"Higgsfield";
 const matchingProvider=!!model && d.provider===knownProvider;
 const ref=matchingProvider?model.ref:"Verify the exact selected model version, availability and supported frame/reference modes on this platform before proceeding. Do not assume that the modes of another platform also apply.";
 const duration=matchingProvider?(omni?"Google Flow: 3–10 seconds per clip without a Google AI subscription; 3–15 seconds with Google AI Plus, Pro or Ultra. Confirm plan and current options. 9:16 or 16:9 only. Split a longer total timeline into supported clips.":model.min+"–"+model.max+" seconds per clip in the verified Higgsfield model catalogue; split longer total timelines into legal clips with coherent transitions."):"Verify clip limits on the selected provider before planning.";
 const ratioWarning=omni && d.provider==="Google Flow" && d.aspect==="1:1"?" Bitte kläre vor der Erstellung ein unterstütztes Format (9:16 oder 16:9); keine stille Änderung.":"";
 let base=String(server??"").replace(/Seedance 2\.0/g,"Seedance 2.6").replace(/Seedance 2\.5/g,"Seedance 2.6").replace(/Kling 2\.6|Kling 3\.0/g,"nicht ausgewähltes älteres Modell");
 if(omni) base=base.replace(/(?:Gemini )?Omni Flash 1\.2/g,"Gemini Omni Flash 1.2");
 else base=base.replace(/(?:Gemini )?Omni Flash 1\.2/g,"nicht ausgewähltes älteres Modell");
 return [
 "MOVE & FLOW · VERBINDLICHER AKTUELLER WORKFLOW (hat Vorrang vor älteren Modellangaben im Basisbriefing):",
 "Gewähltes Videomodell: "+value(d.model,"noch offen")+" | Plattform: "+value(d.provider,"noch offen")+" | Format: "+value(d.aspect,"9:16")+". Verwende genau dieses Modell, verifiziere aktuelle Plattformoptionen. Keine stillen Modellwechsel. "+duration+ratioWarning,
 "1. STARTBILD: "+(d.startImage==="Vorhanden"?"Bitte um das fertige Ausgangsbild, sofern es noch fehlt.": "Erstelle bzw. verwende zunächst den separat kopierbaren "+value(d.startImage,"Bildmodell")+"-Startbild-Prompt und bitte mich, das freigegebene Ergebnis hochzuladen. Keine kostenpflichtige Generierung ohne meine Freigabe.")+" Prüfe Bildaufteilung, "+a.visible+" sichtbare Personen, "+a.active+" aktive Tänzer, klare Rollen und vollständige Beine/Füsse. Zuordnung: "+a.mapping+". Wenn Identitätsbilder vorhanden sind, empfehle jeweils ein klares Porträt pro Avatar, was durch das Bildtool unterstützt wird. Verlange keine unnötigen Referenzen.",
 "2. DANCE BRIEF: BPM erfragen, wenn unbekannt oder eine ausdrücklich erlaubte Tempo-Annahme kennzeichnen. Plane rhythmische Bewegungen, Gewichtstransfers, eindeutige Zählzeiten und gut sichtbare Fussarbeit zur Formation "+a.formation+". Keine Identitäts- oder Outfitwechsel. Nutze das gewählte Format und die Gesamtzeit "+value(d.duration,"offen")+" Sekunden. Wenn die Gesamtzeit die Modellgrenze überschreitet, plane mehrere Clips.",
 "3. VIDEO-REFERENZEN: "+ref+" Empfehle Avatarbild oder gespeicherte Elemente nur, wenn der konkrete Modus dies unterstützt. Keine Behauptung garantierter Identität. Verwende so wenige Referenzen wie nötig, höchstens vier pro Szene, auch wenn das Tool mehr erlaubt. Wenn der Modus kein zusätzliches Gesichtsporträt zulässt, nutze ausschliesslich das freigegebene Startbild. Kläre fehlende Referenzen, statt Gesichter zu erfinden.",
 "4. TEST: Bei komplexem Gruppentanz zuerst einen kurzen, gut prüfbaren Ganzkörper-Test planen; prüfe Identität, Positionskontinuität, Fussarbeit und Rhythmus. Render nicht ungefragt. Empfehle Kostenprüfung vor dem Generieren.",
 "5. MUSIK: "+(d.creatorEditor==="Ja"?"Plane den Schnitt auf BPM, aber erst mit der fertigen Videodatei und meinem eigenen/lizenzierten Track den separaten Creator-Editor-Prompt verwenden.":"Wenn später ein eigener/lizenzierter Track eingebaut werden soll, empfehle den optionalen Creator Editor. Keine Musik automatisch hinzufügen.")+" Keine unautorisierte Musik beschaffen oder einfügen.",
 "BASISBRIEFING UND TANZLOGIK (nur soweit mit obigem Modell und Workflow vereinbar):",
 base
 ].join("\n\n");
}
function editorPrompt(d){
 if(d.creatorEditor!=="Ja")return "";
 return [
 "CREATOR EDITOR · DANCE & BEAT-SYNC",
 "Arbeite mit meinem hochgeladenen fertigen Tanzvideo und meinem eigenen oder dafür lizenzierten Track. Wenn eine Datei fehlt, frage genau danach. Wenn das Audio nicht analysiert werden kann, bitte um BPM bzw. Beatmarker. Beschaffe keine Musik aus externen Quellen. Verändere das Original nicht.",
 "Analysiere Video und Track mit verfügbaren Werkzeugen. Finde Beat, Downbeat, Phrasen und dynamische Akzente, passende Takt- und Schnittpunkte. Synchronisiere Bewegungsakzente und Schnitte behutsam; korrigiere Timing mit kurzen Schnitten oder minimalen Tempoanpassungen nur wenn die Tanzbewegung natürlich bleibt. Originale Beats und Tonhöhe erhalten. Keine wahllosen Übergänge.",
 "Erhalte alle Tänzeridentitäten, Gesicht, Outfit und verständliche Choreografie. Vermeide abrupte Schnitte bei Fussarbeit. Stimmen/Originalton nur falls gewünscht und sinnvoll absenken oder stumm schalten; keine unnötigen Soundeffekte.",
 "Format "+value(d.aspect,"9:16")+", gewünschte Länge "+value(d.duration,"wie Ausgangsvideo")+" Sekunden, bei Abweichung sinnvolle Schnittlänge vorschlagen. Ziel: klarer, moderner Tanzclip mit gutem Beat-Sync und bewusstem Ende. Musikpegel prüfen, keine Übersteuerung. Gib bei geeigneten Tools nach Prüfung eine fertige MP4-Datei zurück. Sonst liefere konkreten Schnittplan mit Timecodes, Beatmarkern, Audio-Einstellungen und Grenzen; nichts als exportiert behaupten."
 ].join("\n\n");
}
root.MoveWorkflow=Object.freeze({models,startPrompt,serverInputs,dancePrompt,editorPrompt});
})(typeof globalThis==="object"?globalThis:window);
