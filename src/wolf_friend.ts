import "frida-il2cpp-bridge";

// ---------------------------------------------------------
// Class References
// ---------------------------------------------------------

const AsmCSharp     = Il2Cpp.domain.assembly("Assembly-CSharp");
const Wolf_Friend   = AsmCSharp.image.class("Wolf_Friend");
const Pet_WolfRemote = AsmCSharp.image.class("Pet_Wolf_Remote");

// ---------------------------------------------------------
// Entry Point
// ---------------------------------------------------------

export function run() {
    // hookStart();   // currently disabled
    // hookAwake();   // currently disabled
}

// ---------------------------------------------------------
// Hook: Wolf_Friend.Start
// ---------------------------------------------------------

function hookStart() {
    const start = Wolf_Friend.method("Start");

    start.implementation = function () {

        // Example: access to _Player_Wolf if needed
        // const wolf = this.field("_Player_Wolf").value;

        this.method<void>("Start").invoke();
    };
}

// ---------------------------------------------------------
// Hook: Wolf_Friend.Awake
// ---------------------------------------------------------

function hookAwake() {
    const awake = Wolf_Friend.method("Awake");

    awake.implementation = function () {

        this.method<void>("Awake").invoke();

        // Example: access to _Player_Wolf if needed
        // const wolf = this.field("_Player_Wolf").value;
    };
}