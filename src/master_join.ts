import "frida-il2cpp-bridge";
import { randomIntGenerator } from ".";
import { clearList } from "./cell_player_list";
import { positions } from "./respawn_animals";
import * as AnimalControl from "./control_animals";
import { cloneStorage } from "./button_pet";

// ---------------------------------------------------------
// Class References
// ---------------------------------------------------------

const AsmCSharp   = Il2Cpp.domain.assembly("Assembly-CSharp");
const Master_Join = AsmCSharp.image.class("Master_Join");

const Unity       = Il2Cpp.domain.assembly("UnityEngine.CoreModule");
const Quaternion        = Unity.image.class("UnityEngine.Quaternion");

// ---------------------------------------------------------
// State
// ---------------------------------------------------------

let joinObj: Il2Cpp.Object;

// ---------------------------------------------------------
// Entry Point
// ---------------------------------------------------------

export function run() {
    hookCreatePlayer();
    // hookJoinRoom();   // optional, currently unused
}

// ---------------------------------------------------------
// Hook: Master_Join.Create_Player
// ---------------------------------------------------------

function hookCreatePlayer() {
    const createPlayer = Master_Join.method("Create_Player");

    createPlayer.implementation = function () {

        // Store reference to the join object once
        if (!joinObj) {
            joinObj = this as Il2Cpp.Object;
        }

        // Clear stored players from pos list
        clearList();
        cloneStorage.length = 0;
        AnimalControl.resetAnimal();

        // if positions is empty
        if (positions == undefined || positions.isNull() || positions.length === 0) {
            this.method<void>("Create_Player").invoke();
            return;
        }

        // this.method("StartCoroutine");
        let transform = positions.get(randomIntGenerator(0, positions.length - 1));
        // Normal wolf spawns
        // transform = this.method("Create_Position").invoke(0) as Il2Cpp.Object;
        // console.log(transform);
        const obj = this.method("Create_Object").invoke(Il2Cpp.string("1 Wolf 0 Player"), transform) as Il2Cpp.Object;
        this.method("StartCoroutine").overload("System.Collections.IEnumerator").invoke(obj);
    };
}

// ---------------------------------------------------------
// Hook: Master_Join.OnJoinedRoom (unused)
// ---------------------------------------------------------

function hookJoinRoom() {
    const join = Master_Join.method("OnJoinedRoom");

    join.implementation = function () {
        this.method("Create_Player").invoke();
    };
}