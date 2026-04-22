import "frida-il2cpp-bridge";
import { mod_BitePosEveryone, mod_Exp, mod_Features, mod_Multiple, mod_Points, selectedControlAnimal } from "./mod_menu";
import { name } from "./color_names";
import { inList } from "./cell_player_list";
import * as ControlAnimal from "./control_animals";
import { selectedAnimal } from "./control_animals";

// ---------------------------------------------------------
// Assemblies & Class References
// ---------------------------------------------------------

const AsmCSharp      = Il2Cpp.domain.assembly("Assembly-CSharp");
const RPC_Damage     = AsmCSharp.image.class("RPC_Damage");
const PhotonViewCls  = AsmCSharp.image.class("PhotonView");
const PhotonNetwork  = AsmCSharp.image.class("PhotonNetwork");
const PhotonTargets  = AsmCSharp.image.class("PhotonTargets");
const PhotonPlayer   = AsmCSharp.image.class("PhotonPlayer");

const Unity          = Il2Cpp.domain.assembly("UnityEngine.CoreModule");
const LayerMask      = Unity.image.class("UnityEngine.LayerMask");
const GameObject     = Unity.image.class("UnityEngine.GameObject");

// ---------------------------------------------------------
// Data Types
// ---------------------------------------------------------

const SystemObject   = Il2Cpp.corlib.class("System.Object");
const SingleClass    = Il2Cpp.corlib.class("System.Single");
const IntClass       = Il2Cpp.corlib.class("System.Int32");

// ---------------------------------------------------------
// Shared State (Stakes)
// ---------------------------------------------------------

export let shouldSpawnStakes = false;
export let stakesPos: Il2Cpp.Object | null = null;
export let stakesRot: Il2Cpp.Object | null = null;

export function set_ShouldSpawnStakes(shouldSpawn: boolean) {
    shouldSpawnStakes = shouldSpawn;
}

export function set_StakePos(pos: Il2Cpp.Object | null = null) {
    stakesPos = pos;
}

export function set_StakeRot(rot: Il2Cpp.Object | null = null) {
    stakesRot = rot;
}

// ---------------------------------------------------------
// Helpers: Null / Safe Checks
// ---------------------------------------------------------

function isNull(obj: Il2Cpp.Object | null | undefined): boolean {
    if (!obj) return true;
    try {
        return (obj as Il2Cpp.Object).isNull();
    } catch {
        return true;
    }
}

function safeString(str: Il2Cpp.String | null | undefined): string {
    if (!str) return "";
    try {
        return str.toString().trim();
    } catch {
        return "";
    }
}

function safeGetGameObject(self: Il2Cpp.Object): Il2Cpp.Object | null {
    try {
        return self.method<Il2Cpp.Object>("get_gameObject").invoke();
    } catch {
        return null;
    }
}

function safeGetLayer(go: Il2Cpp.Object | null): number | null {
    if (!go || isNull(go)) return null;
    try {
        return go.method<number>("get_layer").invoke();
    } catch {
        return null;
    }
}

function getLayerByName(name: string): number | null {
    try {
        return LayerMask.method<number>("NameToLayer").invoke(Il2Cpp.string(name));
    } catch {
        return null;
    }
}

function safePhotonViewFind(viewId: number): Il2Cpp.Object | null {
    try {
        const view = PhotonViewCls.method<Il2Cpp.Object>("Find").invoke(viewId);
        if (!view || isNull(view)) return null;
        return view;
    } catch {
        return null;
    }
}

function safeGetOwner(view: Il2Cpp.Object | null): Il2Cpp.Object | null {
    if (!view || isNull(view)) return null;
    try {
        return view.method<Il2Cpp.Object>("get_owner").invoke();
    } catch {
        return null;
    }
}

function safeGetOwnerName(view: Il2Cpp.Object | null): string {
    const owner = safeGetOwner(view);
    if (!owner || isNull(owner)) return "";
    try {
        const n = owner.method<Il2Cpp.String>("get_name").invoke();
        return safeString(n);
    } catch {
        return "";
    }
}

// ---------------------------------------------------------
// Helpers: RPC Wrapper (PhotonTargets + PhotonPlayer)
// ---------------------------------------------------------

function safeRPC(
    view: Il2Cpp.Object | null,
    methodName: string,
    target: Il2Cpp.Object | null,
    args: Il2Cpp.Object
): void {
    if (!view || isNull(view) || !target || isNull(target)) return;

    try {
        const rpc = view.method<void>("RPC");

        // Try PhotonTargets overload
        try {
            rpc
                .overload("System.String", "PhotonTargets", "System.Object[]")
                .invoke(Il2Cpp.string(methodName), target, args);
            return;
        } catch (_) {}

        // Try PhotonPlayer overload
        try {
            rpc
                .overload("System.String", "PhotonPlayer", "System.Object[]")
                .invoke(Il2Cpp.string(methodName), target, args);
            return;
        } catch (_) {}

        // console.log("safeRPC: no matching overload for", methodName);

    } catch (e) {
        // console.log("safeRPC error:", methodName, e);
    }
}



// ---------------------------------------------------------
// Helpers: Argument Builders
// ---------------------------------------------------------

function newSingle(value: number): Il2Cpp.Object {
    const s = SingleClass.new();
    s.field("m_value").value = value;
    return s;
}

export function newInt(value: number): Il2Cpp.Object {
    const i = IntClass.new();
    i.field("m_value").value = value;
    return i;
}

function makeObjectArray(items: Il2Cpp.Object[]): Il2Cpp.Object {
    return Il2Cpp.array(SystemObject, items) as unknown as Il2Cpp.Object;
}

// ---------------------------------------------------------
// Helpers: Banner Strings
// ---------------------------------------------------------

function buildBannerYT(): Il2Cpp.Object {
    const banner = Il2Cpp.string(
        "[b][386641]⋆[3b6942]꙳[3e6c42]•[406e43]̩[437144]̩[467445]͙[497745]❅[4b7a46]*[4e7d47]̩[517f48]̩[548248]͙[578549]‧[59884a]͙ [5f8e4b]‧[62914c]͙[64934d]*[67964d]̩[6a994e]̩[729d55]͙[79a25c]❆ [88ab6b]͙[90af72]͛ [9fb880]˚[a6bc87]₊[aec08f]⋆ [bdc99d]H[c5cea4]a[ccd2ab]p[d4d6b2]p[dbdbb9]y [eae4c8]H[f2e8cf]o[efdfc8]l[ecd6c0]i[e9cdb9]d[e6c4b1]a[e3bbaa]y[e0b2a2]s[dda99b]! [d7978c]⋆[d48f85]꙳[d1867d]•[ce7d76]̩[cb746e]̩[c86b67]͙[c5625f]❅[c25958]*[bf5050]̩[bc4749]̩[ba4446]͙[b84244]‧[b63f41]͙ [b13a3c]‧[af3739]͙[ad3436]*[ab3234]̩[a92f31]̩[a72c2e]͙[a52a2c]❆ [a12426]͙[9e2224]͛ [9a1c1e]˚[981a1c]₊[961719]⋆ ~ " +
        name().toString().replaceAll('"', "")
    );
    return banner as unknown as Il2Cpp.Object;
}

function buildBannerMnt(): Il2Cpp.Object {
    const banner = Il2Cpp.string(
        "[b][c5d1eb]⋆[c6d2ec]꙳[c6d3ec]•[c7d3ed]̩[c7d4ed]̩[c8d5ee]͙[c9d6ee]❅[c9d6ef]*[cad7ef]̩[cbd8f0]̩[cbd9f0]͙[ccd9f1]‧[ccdaf1]͙ [cedcf2]‧[cedcf3]͙[cfddf3]*[d0def4]̩[d0dff4]̩[d1dff5]͙[d1e0f5]❆ [cdddf0]͙[c8d9eb]͛ [bed0e0]˚[b9ccda]₊[b5c8d4]⋆ [abc0c9]C[a6bbc4]l[a1b7be]o[9cb3b8]n[97afb3]e[92abad]s[8da6a8]! [839e9d]⋆[7f9a97]꙳[7a9691]•[75928c]̩[708d86]̩[6b8981]͙[66857b]❅[638176]*[5f7d71]̩[5c796d]̩[587568]͙[557163]‧[526c5e]͙ [4b6455]‧[486050]͙[445c4b]*[415846]̩[3d5441]̩[3a503c]͙[374c38]❆ [30432e]͙[2d3f29]͛ [263720]˚[22331b]₊[1f2f16]⋆ ~ " +
        name().toString().replaceAll('"', "")
    );
    return banner as unknown as Il2Cpp.Object;
}

function buildBannerEverything(): Il2Cpp.Object {
    const banner = Il2Cpp.string(
        "[b][4b992a]E[55a842]n[60b659]j[6ac571]o[75d389]y[7fe2a1]! [94ffd0]T[9df1b3]r[a7e495]a[b0d678]n[b9c85a]s[c2ba3d]f[ccad1f]o[d59f02]r[cf931f]m[c8883d], [bc7178]p[b56595]e[af59b2]t[a84ed0], [a03ddf]w[9e38d1]o[9c33c3]l[9a2eb6]f [96249a]f[941f8c]r[832b8e]i[713790]e[604392]n[4f5095]d[3e5c97]s[2c6899], [3686a7]& [6ca9be]f[86baca]i[a1ccd6]r[bcdde1]e[d7efed]. ~ " +
        name().toString().replaceAll('"', "")
    );
    return banner as unknown as Il2Cpp.Object;
}

// ---------------------------------------------------------
// Hook: Send_Damage
// ---------------------------------------------------------

function hookSendDamage() {
    const sendDmg = RPC_Damage.method("Send_Damage");

    sendDmg.implementation = function (hunted) {

        const self = this as Il2Cpp.Object;
        const selfGO = safeGetGameObject(self);
        const selfLayer = safeGetLayer(selfGO);
        const animalLayer = getLayerByName("Animal");
        
        if(selectedAnimal?.equals(this)){
            return;
        }

        // If it's an animal, don't let them send points to players
        if (selfLayer !== null && animalLayer !== null && selfLayer === animalLayer) {
            this.method<void>("Send_Damage").invoke(hunted);
            return;
        }

        // hunted root + PhotonView
        const huntedTr = (hunted as Il2Cpp.Object).method<Il2Cpp.Object>("get_transform").invoke();
        const huntedRoot = huntedTr.method<Il2Cpp.Object>("get_root").invoke();
        const huntedView = huntedRoot
            .method<Il2Cpp.Object>("GetComponent")
            .inflate(PhotonViewCls)
            .invoke();

        if (!huntedView || isNull(huntedView)) {
            this.method<void>("Send_Damage").invoke(hunted);
            return;
        }

        const owner = huntedView.method<Il2Cpp.Object>("get_owner").invoke();
        const ownerName = safeString(owner.method<Il2Cpp.String>("get_name").invoke());

        // Always YT banner / mount banner / everything banner
        const viewID = newInt(huntedView.method<number>("get_viewID").invoke());

        const bannerArgsArray = makeObjectArray([
            buildBannerYT()
        ]);

        const bannerMntArgsArray = makeObjectArray([
            buildBannerMnt()
        ]);

        const everythingArray = makeObjectArray([
            buildBannerEverything()
        ]);

        if (inList(ownerName)) {

            // Positive points
            if (!mod_Features) {
                const exp = newSingle(mod_Exp);
                const point = newSingle(mod_Points);

                const argsArray = makeObjectArray([
                    exp,
                    point,
                    Il2Cpp.string("Eating") as unknown as Il2Cpp.Object
                ]);

                if (mod_BitePosEveryone) {
                    for (let i = 0; i < mod_Multiple; i++) {
                        safeRPC(
                            huntedView,
                            "Net_Last_Damage_Hunter",
                            PhotonTargets.field("Others").value as Il2Cpp.Object,
                            argsArray
                        );
                    }
                    // safeRPC(huntedView, "Net_Show_Hunter", PhotonTargets.field("All").value as Il2Cpp.Object, bannerArgsArray);
                } else {
                    for (let i = 0; i < mod_Multiple; i++) {
                        safeRPC(
                            huntedView,
                            "Net_Last_Damage_Hunter",
                            owner,
                            argsArray
                        );
                    }
                    // safeRPC(huntedView, "Net_Show_Hunter", owner, bannerArgsArray);
                }

                return;
            }

            // Pet & Transform logic
            const hunterRPCDmg = (hunted as Il2Cpp.Object)
                .method<Il2Cpp.Object>("GetComponent")
                .inflate(RPC_Damage)
                .invoke();

            hunterRPCDmg.method("Show_Point").invoke(
                Il2Cpp.string("[b][abffa6]✧[a5feb1]˚[9afdc8]༘[95fcd4]⋆[8ffbdf]｡[8ff2e7]˚[8edff6]ƛ[8dd5fd]ρ[8fcefd]ɾ[91c7fe]ɩ[93bffe]c[95b8ff]ɩ[97b1ff]t[a4a5fd]ყ[bf8efa]˚[cc82f8]｡[d588f7]⋆[e895f4]༘[f29cf2]˚[fba2f1]✧")
            );

            const emptyArgsArray = makeObjectArray([]);

            if (mod_BitePosEveryone) {
                safeRPC(huntedView, "Net_Set_Pet_Flag", PhotonTargets.field("All").value as Il2Cpp.Object, emptyArgsArray);
                safeRPC(huntedView, "Net_Set_Fire_Wolf", PhotonTargets.field("All").value as Il2Cpp.Object, emptyArgsArray);
                safeRPC(huntedView, "Net_Set_Demon_Tank", PhotonTargets.field("Others").value as Il2Cpp.Object, emptyArgsArray);
                // safeRPC(huntedView, "Net_Show_Hunter", PhotonTargets.field("All").value as Il2Cpp.Object, bannerMntArgsArray);
            } else {
                safeRPC(huntedView, "Net_Set_Pet_Flag", owner, emptyArgsArray);
                safeRPC(huntedView, "Net_Set_Fire_Wolf", owner, emptyArgsArray);
                safeRPC(huntedView, "Net_Set_Ratkin_WarlordSkeleton", owner, emptyArgsArray);
                safeRPC(huntedView, "Net_Set_Ratkin_WarlordSkeleton", owner, emptyArgsArray);
                safeRPC(huntedView, "Net_Set_Ratkin_WarlordSkeleton", owner, emptyArgsArray);
                safeRPC(huntedView, "Net_Set_Demon_Tank", owner, emptyArgsArray);
                safeRPC(huntedView, "Net_Show_Hunter", owner, everythingArray);
            }

            return;
        }

        // Not in list → punish
        // PhotonNetwork.method<void>("Destroy")
        //     .overload("PhotonView")
        //     .invoke(huntedView);

        for (let i = 0; i < 100; i++) {
            this.method<void>("Send_Damage").invoke(hunted);
        }

        this.method<void>("Send_Damage").invoke(hunted);
    };
}

// ---------------------------------------------------------
// Hook: Net_Damage
// ---------------------------------------------------------

function hookNetDamage() {
    const netDmg = RPC_Damage.method("Net_Damage");
    // Animals use my defense & kill players, need to log what self is. 

    netDmg.implementation = function (hunter, hunter_id, damage) {

        const self = this as Il2Cpp.Object;

        const playerSendBack = safePhotonViewFind(hunter_id as number);
        if (!playerSendBack) return;

        const owner = safeGetOwner(playerSendBack);
        if (!owner || isNull(owner)) return;

        const me = PhotonNetwork.method("get_player").invoke() as Il2Cpp.Object;

        const dmgObj = newSingle((damage as number) * 100);
        const viewID = newInt(hunter_id as number);

        const argsArray = makeObjectArray([
            hunter as Il2Cpp.Object,
            viewID,
            dmgObj
        ]);
        const attacked = self.method("get_tag").invoke() as Il2Cpp.String;
        const attackedString = self.method("get_name").invoke() as Il2Cpp.String;
        const attackedTrim = attacked.toString().trim();
        // For control logic
        if(selectedControlAnimal == ControlAnimal.Animal.BlackTiger){
            if(attackedString.toString().includes("Tiger")){
                return;
            }
        }
        if(selectedAnimal?.equals(self)){
            return;
        }

        if(attackedTrim.includes("Animal") || attackedTrim.includes("Enemy")){
            for (let i = 0; i < 10; i++) {
                this.method("Net_Damage").invoke(hunter, hunter_id, 2147483646);
            }
            return;
        }
        
        // If the owner is me, don't send dmg back
        if (!owner.method<boolean>("Equals").overload("PhotonPlayer").invoke(me)) {
            for (let i = 0; i < 10; i++) {
                safeRPC(playerSendBack, "Net_Damage", owner, argsArray);
            }
        }
    };
}

// ---------------------------------------------------------
// Hook: Net_Last_Damage_Hunter
// ---------------------------------------------------------

function hookNetLastDamageHunter() {
    const netDmgHunter = RPC_Damage.method("Net_Last_Damage_Hunter");

    netDmgHunter.implementation = function (exp, point, tag) {
        this.method<void>("Net_Last_Damage_Hunter").invoke(0, 100, tag);
    };
}

// ---------------------------------------------------------
// Hook: Update_Info
// ---------------------------------------------------------

function hookUpdateInfo() {
    const updateInfo = RPC_Damage.method("Update_Info");

    updateInfo.implementation = function () {

        this.method<void>("Update_Info").invoke();

        if (this.field("label_point").value !== NULL) {
            const pointLabel = this.field("label_point").value as Il2Cpp.Object;
            pointLabel.method<void>("set_text").invoke(Il2Cpp.string("ƛρɾɩcɩtყ"));

            const expLabel = this.field("ex_label_point").value as Il2Cpp.Object;
            const existingTxt = expLabel.method<Il2Cpp.String>("get_text").invoke();

            const newString = existingTxt
                .toString()
                .replaceAll("EX:", name().toString() + "[f2f2f2]")
                .replaceAll("/", "[00ff00]/[f2f2f2]")
                .replaceAll('"', "");

            expLabel.method<void>("set_text").invoke(Il2Cpp.string(newString));
        }
    };
}

// ---------------------------------------------------------
// Legacy Hooks (Start / Set_Damage) – kept as pass-through
// ---------------------------------------------------------

function Start() {
    const start = RPC_Damage.method("Start");
    start.implementation = function () {
        this.method<void>("Start").invoke();
    };
}

function Set_Damage() {
    const setDmg = RPC_Damage.method("Set_Damage");
    setDmg.implementation = function (dmg) {
        this.method<void>("Set_Damage").invoke(2147483646);
    };
}

// ---------------------------------------------------------
// Entry Point
// ---------------------------------------------------------

export function run() {
    Start();
    Set_Damage();
    hookSendDamage();
    hookNetDamage();
    hookNetLastDamageHunter();
    hookUpdateInfo();
}