import "frida-il2cpp-bridge";

// ---------------------------------------------------------
// Assembly & Class References
// ---------------------------------------------------------

const AssemblyCSharp = Il2Cpp.domain.assembly("Assembly-CSharp");
const Unity = Il2Cpp.domain.assembly("UnityEngine.CoreModule");
const GameObjectClass = Unity.image.class("UnityEngine.GameObject");
const ButtonMenu = AssemblyCSharp.image.class("Button_Menu");

// ---------------------------------------------------------
// State Flags
// ---------------------------------------------------------


// ---------------------------------------------------------
// Entry Point
// ---------------------------------------------------------

export function run() {
    hookUpdate();
}


function hookUpdate(){
    const update = ButtonMenu.method("Start");
    update.implementation = function(){
        
        const allGO = GameObjectClass.method("FindObjectsOfType", 0).inflate(GameObjectClass).invoke() as Il2Cpp.Array
        for(const go of allGO){
            const goLayer = (go as Il2Cpp.Object).method("get_layer").invoke();
            // console.log("GameObject >> ", go, " Layer >> ", goLayer);
        }


        this.method("Start").invoke();
    }
}