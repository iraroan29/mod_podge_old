import "frida-il2cpp-bridge";
import { name } from "./color_names";

// ---------------------------------------------------------
// Class References
// ---------------------------------------------------------

const AsmCSharp = Il2Cpp.domain.assembly("Assembly-CSharp");
export const Input_ID = AsmCSharp.image.class("Input_ID");
export let _ID: Il2Cpp.String

// ---------------------------------------------------------
// Entry Point
// ---------------------------------------------------------

export function run() {
    hookOnSubmit();
    hookOnStart();
}

// ---------------------------------------------------------
// Hook: Input_ID.OnSubmit
// ---------------------------------------------------------

function hookOnStart(){
    const start = Input_ID.method("Start");
    start.implementation = function(){
        this.method("Start").invoke();

        const mInput = this.field("mInput").value as Il2Cpp.Object;
        mInput.field("characterLimit").value = 500;
        _ID = mInput.field("mValue").value as Il2Cpp.String;
    }
}


function hookOnSubmit() {
    const onSubmit = Input_ID.method("OnSubmit");

    onSubmit.implementation = function () {
        const mInput = this.field("mInput").value as Il2Cpp.Object;
        _ID = mInput.field("mValue").value as Il2Cpp.String;
        // Override the submitted value
        // console.log(mInput.field("characterLimit").value);

        // Call original
        this.method<void>("OnSubmit").invoke();
    };
}