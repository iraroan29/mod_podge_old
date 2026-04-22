import "frida-il2cpp-bridge";

// ---------------------------------------------------------
// Class References
// ---------------------------------------------------------

const AsmCSharp = Il2Cpp.domain.assembly("Assembly-CSharp").image;
const CharHUDOnOff = AsmCSharp.class("CharacterHUD_OnOff");

const Unity          = Il2Cpp.domain.assembly("UnityEngine.CoreModule");
const GameObject     = Unity.image.class("UnityEngine.GameObject");

// ---------------------------------------------------------
// Shared Exports
// ---------------------------------------------------------


// ---------------------------------------------------------
// Entry Point
// ---------------------------------------------------------

export function run() {
   HookCharacterHUDOnOff();
}

function HookCharacterHUDOnOff(){
    const method = CharHUDOnOff.method("CharacterHUD_SetOnOff");

    method.implementation = function(flag) {
        this.method("CharacterHUD_SetOnOff").invoke(true);
    };
}