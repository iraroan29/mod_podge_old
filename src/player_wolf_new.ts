import "frida-il2cpp-bridge";
import { mod_BodySize, mod_Gravity, mod_JumpingOn, mod_LightningOn, mod_Speed, playerOffset } from "./mod_menu";
import { ChatParticipant } from "./chat_participant";

// ---------------------------------------------------------
// Assemblies & Class References
// ---------------------------------------------------------

const AsmCSharp       = Il2Cpp.domain.assembly("Assembly-CSharp");
const Player_Wolf     = AsmCSharp.image.class("Player_Wolf");
const Guardian        = AsmCSharp.image.class("Attack_Animals_Snow_Wolf_Guardian");
const Texture         = AsmCSharp.image.class("Player_Texture");

const Unity           = Il2Cpp.domain.assembly("UnityEngine.CoreModule");
const Object          = Unity.image.class("UnityEngine.Object");
const Vector3        = Unity.image.class("UnityEngine.Vector3");

const PhysicsModule   = Il2Cpp.domain.assembly("UnityEngine.PhysicsModule");
const SphereCollider        = PhysicsModule.image.class("UnityEngine.SphereCollider");

const Time = Il2Cpp.domain
    .assembly("UnityEngine.CoreModule")
    .image
    .class("UnityEngine.Time");


// ---------------------------------------------------------
// Data Types
// ---------------------------------------------------------

const SystemObject = Il2Cpp.corlib.class("System.Object");
const SystemBoolean = Il2Cpp.corlib.class("System.Boolean");


// ---------------------------------------------------------
// Globals
// ---------------------------------------------------------

export let wolf: Il2Cpp.Object;
export let texture: Il2Cpp.Object;

export let transform: Il2Cpp.Object;
export let moveSpeed: number;
export let attacking: boolean
export let jumping: boolean;
let gradeTimer = 0;
const gradeInterval = 0.15; // seconds between updates (150ms)

// Cached frostStakes prefab
let frostPrefab: Il2Cpp.Object | null = null;

// Unity Instantiate(Object, Vector3, Quaternion)
const Instantiate = Object
    .method("Instantiate")
    .overload("UnityEngine.Object", "UnityEngine.Vector3", "UnityEngine.Quaternion");

// ---------------------------------------------------------
// Guardian Lookup
// ---------------------------------------------------------

function getGuardian(): Il2Cpp.Object | null {
    const list = Il2Cpp.gc.choose(Guardian);
    if (list.length === 0) {
        // console.log("No guardian found");
        return null;
    }
    return list[0];
}

// ---------------------------------------------------------
// Extract FrostStakes Prefab
// ---------------------------------------------------------

function extractFrostPrefab(): Il2Cpp.Object | null {
    if (frostPrefab) return frostPrefab;

    const guardian = getGuardian();
    if (!guardian) {
        // console.log("No guardian found");
        return null;
    }

    frostPrefab = guardian.field("frostStakes").value as Il2Cpp.Object;
    // console.log("Extracted frostStakes prefab:", frostPrefab);

    return frostPrefab;
}

// ---------------------------------------------------------
// Spawn FrostStakes
// ---------------------------------------------------------

export function spawnCustomFrostStakes(pos: Il2Cpp.Object, rot: Il2Cpp.Object) {
    const prefab = extractFrostPrefab();
    if (!prefab || prefab.isNull()) return;

    const stakes = Instantiate.invoke(prefab, pos, rot) as Il2Cpp.Object;
    if (!stakes || stakes.isNull()) return;

    return stakes;
}

// ---------------------------------------------------------
// Main Entry
// ---------------------------------------------------------

export function run() {
    hookStart();
    hookUpdate();
    // hookFixedUpdate();
    hookDamage();
    hookAttackOn();
}

// ---------------------------------------------------------
// AttackON Hook
// ---------------------------------------------------------

function hookAttackOn() {
    const attackOn = Player_Wolf.method("AttackON");

    attackOn.implementation = function () {

        if (mod_JumpingOn){
            jumping = true;
            this.method("JumpOn").invoke();
            jumping = false;
        }
        if (mod_LightningOn){
            this.method("AttackON_Lighting").invoke();
        }
        if (!mod_JumpingOn && !mod_LightningOn){
            this.method("AttackON").invoke();
        }
    };
}

// ---------------------------------------------------------
// Start Hook
// ---------------------------------------------------------

function hookStart() {
    const start = Player_Wolf.method("Start");

    start.implementation = function () {
        this.method<void>("Start").invoke();
        const myGO = (this as Il2Cpp.Object).method("get_gameObject").invoke() as Il2Cpp.Object
        const colliders = myGO.method<Il2Cpp.Array>("GetComponentsInChildren", 0)
                    .inflate(SphereCollider)
                    .invoke();
        // const headCollider = colliders.get(colliders.length - 1) as Il2Cpp.Object;
        // headCollider.method("set_radius").invoke(2);
        // console.log("Start")
        // for(const collider of colliders){
        //     console.log(collider);
        //     // (collider as Il2Cpp.Object).method("set_enabled").invoke(isEnabled);
        // }
    };
}

// ---------------------------------------------------------
// Update Hook
// ---------------------------------------------------------

let counter = 0;
let storedPhasingState = true;

function hookUpdate() {
    const update = Player_Wolf.method("Update");

    update.implementation = function () {

        // Movement & stats
        this.field("XWOLF").value = true;
        this.field("level_move").value = 1500;
        this.field("eat_spped").value = 500;
        this.field("body_size").value = mod_BodySize;
        this.field("gravity").value = mod_Gravity;
        this.field("runSpeed").value = mod_Speed;
        this.field("hp").value = 0;

        const me = this.method<Il2Cpp.Object>("get_gameObject").invoke();
        texture = me.method<Il2Cpp.Object>("GetComponentInChildren")
                .inflate(Texture)
                .invoke();
        
        wolf = this as Il2Cpp.Object;
        moveSpeed = this.field("moveSpeed").value as number;
        attacking = this.field("attack_flag").value as boolean;

        // HUD grade update
        // Add deltaTime to the timer
        const dt = Time.method<number>("get_deltaTime").invoke();
        gradeTimer += dt;

        if (gradeTimer >= gradeInterval) {
            gradeTimer = 0;

            const chatPart = me
                .method<Il2Cpp.Object>("GetComponentInChildren")
                .inflate(ChatParticipant)
                .invoke();

            if (chatPart) {
                chatPart.method<void>("Set_hudText_Grade").invoke(Il2Cpp.string("Lv13"));
            }
        }

        // me.method("set_tag").invoke(Il2Cpp.string("Ragdoll"));

        // Cache transform
        this.method("Update").invoke();
        

    };
}

function hookFixedUpdate() {
    const fixedUpdate = Player_Wolf.method("FixedUpdate");

    // Save original BEFORE replacing implementation
    const original = fixedUpdate;   // <-- correct for v0.12.1

    fixedUpdate.implementation = function () {
        // Call original FixedUpdate
        // original.invoke(this);   // <-- correct call/

        // Now apply your offset
        transform = this.method("get_transform").invoke() as Il2Cpp.Object;
        const position = transform.method("get_position").invoke() as Il2Cpp.Object;

        const vec = Vector3.alloc().unbox();
        vec.field("x").value = position.field("x").value;
        vec.field("y").value = (position.field("y").value as number) + playerOffset;
        vec.field("z").value = position.field("z").value;

        transform.method("set_position").invoke(vec);
    };
}


// ---------------------------------------------------------
// Damage Hook
// ---------------------------------------------------------

function hookDamage() {
    const damage = Player_Wolf.method("Damage");

    damage.implementation = function (damage) {
        // No damage taken
    };
}