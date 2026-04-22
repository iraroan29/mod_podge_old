import "frida-il2cpp-bridge";

// ---------------------------------------------------------
// Class References
// ---------------------------------------------------------

const AsmCSharp = Il2Cpp.domain.assembly("Assembly-CSharp").image;

const mountain     = AsmCSharp.class("Attack_Animals_Mountain_Wolf_Guardian");
const snow         = AsmCSharp.class("Attack_Animals_Snow_Wolf_Guardian");
const wild         = AsmCSharp.class("Attack_Animals_Wild_Wolf_Guardian");
const dragon       = AsmCSharp.class("Attack_Animals_Dragon");
const tiger        = AsmCSharp.class("Attack_Animals_Tiger");
const xeno         = AsmCSharp.class("Xenokarce");
const demon_tank   = AsmCSharp.class("Demon_Tank");
const ratkin       = AsmCSharp.class("Player_RatkinWarlordSkeleton");

// ---------------------------------------------------------
// Shared Exports
// ---------------------------------------------------------

export let frostStakes: Il2Cpp.Object;

// ---------------------------------------------------------
// Entry Point
// ---------------------------------------------------------

export function run() {
    MntUpdate();
    // SnowUpdate();
    WildUpdate();
    DragonUpdate();
    // TigerUpdate();
    // XenokarceUpdate();
    // DemonTankUpdate();
    // RatkinUpdate();
}

// ---------------------------------------------------------
// Mountain Wolf Guardian
// ---------------------------------------------------------

function MntUpdate() {
    mountain.method("Update").implementation = function () {
        this.field("health").value = -1;
        this.method<void>("Damage").invoke(1);
        this.method<void>("Update").invoke();
    };
}

// ---------------------------------------------------------
// Snow Wolf Guardian (captures frostStakes)
// ---------------------------------------------------------

function SnowUpdate() {
    snow.method("Update").implementation = function () {
        this.field("health").value = -1;
        frostStakes = this.field("frostWave").value as Il2Cpp.Object;
        this.method<void>("Damage").invoke(1);
        this.method<void>("Update").invoke();
    };
}

// ---------------------------------------------------------
// Wild Wolf Guardian
// ---------------------------------------------------------

function WildUpdate() {
    wild.method("Update").implementation = function () {
        this.field("health").value = -1;
        this.method<void>("Damage").invoke(1);
        this.method<void>("Update").invoke();
    };
}

// ---------------------------------------------------------
// Dragon
// ---------------------------------------------------------

function DragonUpdate() {
    dragon.method("Update").implementation = function () {
        this.field("health").value = -1;
        this.method<void>("Damage").invoke(1);
        this.method<void>("Update").invoke();
    };
}

// ---------------------------------------------------------
// Tiger
// ---------------------------------------------------------

function TigerUpdate() {
    tiger.method("Update").implementation = function () {
        this.field("health").value = -1;
        this.method<void>("Update").invoke();
    };
}

// ---------------------------------------------------------
// Xenokarce
// ---------------------------------------------------------

function XenokarceUpdate() {
    xeno.method("Update").implementation = function () {
        this.field("health").value = -1;
        this.field("damage_max").value = 10_000_000;
        this.method<void>("Update").invoke();
    };
}

// ---------------------------------------------------------
// Demon Tank
// ---------------------------------------------------------

function DemonTankUpdate() {
    demon_tank.method("Update").implementation = function () {
        this.field("damage_max").value =
            this.field<number>("health_Max").value / 10;

        this.method<void>("Update").invoke();
    };
}

// ---------------------------------------------------------
// Ratkin (disabled)
// ---------------------------------------------------------

function RatkinUpdate() {
    ratkin.method("Update").implementation = function () {
        this.field("health").value = -1;
        this.method<void>("Update").invoke();
    };
}