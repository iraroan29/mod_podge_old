import "frida-il2cpp-bridge";
import { mod_numSpawns } from "./mod_menu";

// ---------------------------------------------------------
// Class References
// ---------------------------------------------------------

const AsmCSharp  = Il2Cpp.domain.assembly("Assembly-CSharp");
const RespawnAnm = AsmCSharp.image.class("Respawn_Animals");
const PhotonView = AsmCSharp.image.class("PhotonView");
const PhotonNetworkClass = AsmCSharp.image.class("PhotonNetwork");
const Unity          = Il2Cpp.domain.assembly("UnityEngine.CoreModule");
const GameObject     = Unity.image.class("UnityEngine.GameObject");
const Quaternion        = Unity.image.class("UnityEngine.Quaternion");

// ---------------------------------------------------------
// Data Types
// ---------------------------------------------------------

const SystemObject = Il2Cpp.corlib.class("System.Object");
const SystemString     = Il2Cpp.corlib.class("System.String");


export let positions: Il2Cpp.Array;

// ---------------------------------------------------------
// Entry Point
// ---------------------------------------------------------

export function run() {
    hookStart();
    hookCreateAnimals();
    hookUpdate();
}

// ---------------------------------------------------------
// Hook: Respawn_Animals.Start
// ---------------------------------------------------------

function hookStart() {
    const start = RespawnAnm.method("Start");

    start.implementation = function () {
        this.field("respawn_prey_animals_check_time").value = 30;
		this.field("respawn_Fantasy_animals_check_time").value = 30;

        // Call original
        this.method<void>("Start").invoke();
        positions = this.field("positions").value as Il2Cpp.Array;

        const animalsPreyNaturallySpawn = Il2Cpp.array(SystemString, [
            // Il2Cpp.string("Dragon High"),
            // Il2Cpp.string("Snow Guardian"),
            Il2Cpp.string("Mountain Wolf Guardian"),
            Il2Cpp.string("Wild Wolf Guardian"),
            Il2Cpp.string("BARGHEST"),
            Il2Cpp.string("CERBERUS"),
            Il2Cpp.string("CHIMERA"),
            Il2Cpp.string("VAMPIRE"),
            Il2Cpp.string("MANTICORA"),
            // Il2Cpp.string("Xenokarce/xenokarce"),
            // Il2Cpp.string("Black Tiger_new"),
        ]);
        const animalsFantNaturallySpawn = Il2Cpp.array(SystemString, [
            Il2Cpp.string("FluffySheep"),
            Il2Cpp.string("Pig")
        ]);
        
        // console.log("\nFantasy animals")
        // const preyarray = this.field("fantasy_animals").value as Il2Cpp.Array;
        // for(const prey of preyarray){
        //     console.log(prey)
        // }

        // console.log("\nAttack animals")
        // const ackarray = this.field("predator_animals").value as Il2Cpp.Array;
        // for(const prey of ackarray){
        //     console.log(prey)
        // }

        // console.log("\nPrey animals")
        // const faarray = this.field("prey_animals").value as Il2Cpp.Array;
        // for(const prey of faarray){
        //     console.log(prey)
        // }

        this.field("prey_animals").value = animalsPreyNaturallySpawn;
        this.field("fantasy_animals").value = animalsFantNaturallySpawn;
    };
}

function hookCreateAnimals(){
    const createAnm = RespawnAnm.method("Create_Animals");
    createAnm.implementation = function(animalName, position){
        PhotonNetworkClass.method<Il2Cpp.Object>("Instantiate")
                .invoke(animalName, position, Quaternion.method("get_identity").invoke() as Il2Cpp.Object, 0);
    }
}

function hookUpdate(){
    const update = RespawnAnm.method("Update");
    update.implementation = function(){

        this.field("prey_Animals_MAX_Count").value     = mod_numSpawns;
        this.field("fantasy_Animals_Max_Count").value  = Math.round(mod_numSpawns / 10);

        this.method("Update").invoke();
    }
        
}