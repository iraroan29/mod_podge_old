import "frida-il2cpp-bridge";
import { wolf } from "./player_wolf_new";

// ---------------------------------------------------------
// Assembly & Class References
// ---------------------------------------------------------

const AssemblyCSharp = Il2Cpp.domain.assembly("Assembly-CSharp");
const CharState = AssemblyCSharp.image.class("CharacterState");
const UnityCore = Il2Cpp.domain.assembly("UnityEngine.CoreModule");

const GameObjectClass = UnityCore.image.class("UnityEngine.GameObject");
const PhotonNetworkClass = AssemblyCSharp.image.class("PhotonNetwork");
const PhotonView = AssemblyCSharp.image.class("PhotonView");

export const ButtonPetClass = AssemblyCSharp.image.class("Button_Pet");

export let cloneStorage: Il2Cpp.Object[] = [];

// ---------------------------------------------------------
// State Flags
// ---------------------------------------------------------

let buttonInstance: Il2Cpp.Object;

export let isBan: boolean = false;
export let isExtras: boolean = false;
export let isEnabled: boolean = false;

// ---------------------------------------------------------
// Entry Point
// ---------------------------------------------------------

export function run() {
    hookUpdate();
    hookButtonPetFlag();
}

// ---------------------------------------------------------
// Pet Spawning
// ---------------------------------------------------------

export function spawnPet(prefabName: Il2Cpp.String, amount: number, clone: boolean = false) {
    const player = GameObjectClass
        .method<Il2Cpp.Object>("FindWithTag")
        .invoke(Il2Cpp.string("Player")) as Il2Cpp.Object;

    if (!player) return;

    const transform = player.method("get_transform").invoke() as Il2Cpp.Object;
    const playerPosition = transform.method("get_position").invoke() as Il2Cpp.Object;
    const playerRotation = transform.method("get_rotation").invoke() as Il2Cpp.Object;
    if (clone){
        cloneStorage.push(wolf);
        buttonInstance.field("pet_tiger").value = PhotonNetworkClass.method<Il2Cpp.Object>("Instantiate").invoke(prefabName, playerPosition, playerRotation, 0);
        cloneStorage.at(cloneStorage.length - 1)?.method("set_enabled").invoke(isEnabled);
        return;
    }
    for (let i = 0; i < amount; i++) {
        buttonInstance.field("pet_tiger").value =
            PhotonNetworkClass.method<Il2Cpp.Object>("Instantiate")
                .invoke(prefabName, playerPosition, playerRotation, 0);
    }
}

// switch if clones are enabled or disabled
export function cloneControl(){
    isEnabled = !isEnabled;
    for(const clone of cloneStorage){
        // console.log((clone as Il2Cpp.Object).field("_characterState").value);
        (clone as Il2Cpp.Object).field("_characterState").value = CharState.field("Attack").value;
        (clone as Il2Cpp.Object).method("set_enabled").invoke(isEnabled);
    }
}


// ---------------------------------------------------------
// Spawn Enums
// ---------------------------------------------------------

export enum Spawns {
    Pet_Tiger,
    Ratkin_Boss,
    Tiger_Boss,
    Wild_Boss,
    Mnt_Boss,
    Snow_Boss,
    Arcane_Crab,
    Arcane_Shark,
    Demon_Tank,
    Demon_Imp,
    Demon_Striker,
    Monster_Insect,
    Monster_Juggernaut,
    Monster_Slug,
    Size
}

export function getSpawnName(index: number): Il2Cpp.String {
    switch (index) {
        case 0: return Il2Cpp.string("kid tiger_new");
        case 1: return Il2Cpp.string("Ratkin/Ratkin_WarlordSkeleton");
        case 2: return Il2Cpp.string("Black Tiger_new");
        case 3: return Il2Cpp.string("Wild Wolf Guardian");
        case 4: return Il2Cpp.string("Mountain Wolf Guardian");
        case 5: return Il2Cpp.string("Snow Guardian");
        case 6: return Il2Cpp.string("Xenokarce/xenokarce");
        case 7: return Il2Cpp.string("Xenokarce/pistriptere");
        case 8: return Il2Cpp.string("WolfAndDino/Demon_Tank");
        case 9: return Il2Cpp.string("WolfAndDino/Demon_Imp");
        case 10: return Il2Cpp.string("WolfAndDino/Demon_Striker");
        case 11: return Il2Cpp.string("Hellgate/Monster_Insect");
        case 12: return Il2Cpp.string("Hellgate/Monster_Juggernaut");
        case 13: return Il2Cpp.string("Hellgate/Monster_Slug");
    }
    return Il2Cpp.string("");
}

// ---------------------------------------------------------
// Clone Enums
// ---------------------------------------------------------

export enum Clones {
    Snow,
    Mountain,
    Wild,
    Akita,
    Border_Collie,
    Bull_Terrior,
    BullDog,
    Corgi,
    Dalmation,
    Doberman,
    Golden_Retriever,
    Husky,
    JR_Terrior,
    Lab,
    PitBull,
    Pug,
    Sheperd,
    Toy_Terrior,
    Mecha0,
    Mecha1,
    Mecha2,
    Mecha3,
    Size
}

export function getCloneName(index: number): Il2Cpp.String {
    switch (index) {
        case 0: return Il2Cpp.string("1 Wolf 0 Player");
        case 1: return Il2Cpp.string("0 Wolf 2 Player");
        case 2: return Il2Cpp.string("2 Wolf 3 Player");
        case 3: return Il2Cpp.string("WildDig_Akita_Player");
        case 4: return Il2Cpp.string("WildDig_Border_Collie_Player");
        case 5: return Il2Cpp.string("WildDig_Bull_Terrier_Player");
        case 6: return Il2Cpp.string("WildDig_Bulldog_Player");
        case 7: return Il2Cpp.string("WildDig_Corgi_Player");
        case 8: return Il2Cpp.string("WildDig_Dalmatian_Player");
        case 9: return Il2Cpp.string("WildDig_Doberman_Player");
        case 10: return Il2Cpp.string("WildDig_G_Retriever_Player");
        case 11: return Il2Cpp.string("WildDig_Husky_Player");
        case 12: return Il2Cpp.string("WildDig_JR_Terrier_Player");
        case 13: return Il2Cpp.string("WildDig_Labrador_Player");
        case 14: return Il2Cpp.string("WildDig_Pitbull_Player");
        case 15: return Il2Cpp.string("WildDig_Pug_Player");
        case 16: return Il2Cpp.string("WildDig_Shepherd_Player");
        case 17: return Il2Cpp.string("WildDig_Toy_Terrier_Player");
        case 18: return Il2Cpp.string("4 Wolf 0 Player");
        case 19: return Il2Cpp.string("4 Wolf 1 Player");
        case 20: return Il2Cpp.string("4 Wolf 2 Player");
        case 21: return Il2Cpp.string("4 Wolf 3 Player");
    }
    return Il2Cpp.string("");
}

// ---------------------------------------------------------
// Weak Animal Enums
// ---------------------------------------------------------

export enum WeakAnimals {
    Squirrel,
    BrownRabbit,
    BlackChicken,
    FluffySheep,
    KudoAnt,
    Size
}

export function getWAName(index: number): Il2Cpp.String {
    switch (index) {
        case WeakAnimals.Squirrel: return Il2Cpp.string("squirrel")
        case WeakAnimals.BrownRabbit: return Il2Cpp.string("Rabbit Brown")
        case WeakAnimals.BlackChicken: return Il2Cpp.string("Chicken Black")
        case WeakAnimals.FluffySheep: return Il2Cpp.string("FluffySheep")
        case WeakAnimals.KudoAnt: return Il2Cpp.string("KuduAntelope")
    }
    return Il2Cpp.string("");
}

// ---------------------------------------------------------
// Monster Insect Animal Enums
// ---------------------------------------------------------

export enum MIAnimals {
    Insect,
    Slug,
    Jug,
    Size
}

export function getMIName(index: number): Il2Cpp.String {
    switch (index) {
        case MIAnimals.Insect: return Il2Cpp.string("Hellgate/Monster_Insect");
        case MIAnimals.Jug: return Il2Cpp.string("Hellgate/Monster_Juggernaut");
        case MIAnimals.Slug: return Il2Cpp.string("Hellgate/Monster_Slug");
    }
    return Il2Cpp.string("");
}

// ---------------------------------------------------------
// Xenokarce Animal Enums
// ---------------------------------------------------------

export enum XenoAnimals {
    Xeno,
    Pistriptere,
    Caniathrox,
    Cephalonops,
    Size
}

export function getXenoName(index: number): Il2Cpp.String {
    switch (index) {
        case XenoAnimals.Caniathrox: return Il2Cpp.string("Xenokarce/caniathrox");
        case XenoAnimals.Cephalonops: return Il2Cpp.string("Xenokarce/cephalonops");
        case XenoAnimals.Pistriptere: return Il2Cpp.string("Xenokarce/pistriptere");
        case XenoAnimals.Xeno: return Il2Cpp.string("Xenokarce/xenokarce");
    }
    return Il2Cpp.string("");
}

// ---------------------------------------------------------
// Xenokarce Animal Enums
// ---------------------------------------------------------

export enum DemonAnimals {
    Imp,
    Striker,
    Tank,
    Size
}

export function getDemonName(index: number): Il2Cpp.String {
    switch (index) {
        case DemonAnimals.Tank: return Il2Cpp.string("WolfAndDino/Demon_Tank");
        case DemonAnimals.Imp: return Il2Cpp.string("WolfAndDino/Demon_Imp");
        case DemonAnimals.Striker: return Il2Cpp.string("WolfAndDino/Demon_Striker");
    }
    return Il2Cpp.string("");
}

// ---------------------------------------------------------
// Attack Animal Enums
// ---------------------------------------------------------

export enum AttackAnimals {
    Rhino,
    Elephant,
    Giraffe,
    Bison,
    Bear,
    Leopard,
    Bunny,
    Tiger,
    Crocodile,
    BARGHEST,
    CERBERUS,
    CHIMERA,
    SNAKE,
    MANTICORA,
    VAMPIRE,
    Size
}

export function getAAName(index: number): Il2Cpp.String {
    switch (index) {
        case AttackAnimals.Rhino: return Il2Cpp.string("rhino")
        case AttackAnimals.Elephant: return Il2Cpp.string("Elephant")
        case AttackAnimals.Giraffe: return Il2Cpp.string("Giraffe")
        case AttackAnimals.Bison: return Il2Cpp.string("Bison")
        case AttackAnimals.Bear: return Il2Cpp.string("Bear")
        case AttackAnimals.Leopard: return Il2Cpp.string("Leopard")
        case AttackAnimals.Bunny: return Il2Cpp.string("Bunny")
        case AttackAnimals.Tiger: return Il2Cpp.string("Tiger")
        case AttackAnimals.Crocodile: return Il2Cpp.string("Crocodile")
        case AttackAnimals.BARGHEST: return Il2Cpp.string("BARGHEST")
        case AttackAnimals.CERBERUS: return Il2Cpp.string("CERBERUS")
        case AttackAnimals.CHIMERA: return Il2Cpp.string("CHIMERA")
        case AttackAnimals.SNAKE: return Il2Cpp.string("GIANT_VIPER")
        case AttackAnimals.MANTICORA: return Il2Cpp.string("MANTICORA")
        case AttackAnimals.VAMPIRE: return Il2Cpp.string("VAMPIRE")
    }
    return Il2Cpp.string("");
}

// ---------------------------------------------------------
// Hook: Update()
// ---------------------------------------------------------

function hookUpdate() {
    const updateMethod = ButtonPetClass.method("Update");

    updateMethod.implementation = function () {
        if (!buttonInstance) {
            buttonInstance = this as Il2Cpp.Object;
        }

        this.method<void>("Update").invoke();
    };
}

// ---------------------------------------------------------
// Hook: Button_Pet_Flag()
// ---------------------------------------------------------

function hookButtonPetFlag() {
    const flagMethod = ButtonPetClass.method("Button_Pet_Flag");

    flagMethod.implementation = function () {

        this.field("pet_tiger").value = NULL;
        this.method<void>("Button_Pet_Flag").invoke();
    };
}