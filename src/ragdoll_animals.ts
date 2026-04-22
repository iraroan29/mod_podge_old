import "frida-il2cpp-bridge";

// ---------------------------------------------------------
// Class References
// ---------------------------------------------------------

const AsmCSharp       = Il2Cpp.domain.assembly("Assembly-CSharp");
const Ragdoll_Animals = AsmCSharp.image.class("Ragdoll_Animals");

// ---------------------------------------------------------
// Entry Point
// ---------------------------------------------------------

export function run() {
    // hookUpdate();   // currently disabled
}

// ---------------------------------------------------------
// Hook: Ragdoll_Animals.Update
// ---------------------------------------------------------

function hookUpdate() {
    const update = Ragdoll_Animals.method("Update");

    update.implementation = function () {

        // Prevent ragdoll destruction
        this.field("destroy_time").value = 100000;

        // Call original
        this.method<void>("Update").invoke();
    };
}