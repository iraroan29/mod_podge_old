import "frida-il2cpp-bridge";
import { mod_Features } from "./mod_menu";

// ---------------------------------------------------------
// Assemblies & Class References
// ---------------------------------------------------------

const AssemblyCSharp = Il2Cpp.domain.assembly("Assembly-CSharp");
const PhotonNetworkClass = AssemblyCSharp.image.class("PhotonNetwork");
const PhotonPlayerClass = AssemblyCSharp.image.class("PhotonPlayer");
const PhotonViewClass  = AssemblyCSharp.image.class("PhotonView");

export const CellPlayerListClass = AssemblyCSharp.image.class("Cell_Player_List");

const UnityCore = Il2Cpp.domain.assembly("UnityEngine.CoreModule");
const ColorClass = UnityCore.image.class("UnityEngine.Color");

const ListGeneric = Il2Cpp.domain
    .assembly("mscorlib")
    .image.class("System.Collections.Generic.List`1");

// ---------------------------------------------------------
// State
// ---------------------------------------------------------

let posList: Il2Cpp.Object[] = [];
let banList: string[] = [];

export let selectedPlayerList: Il2Cpp.Object;

// ---------------------------------------------------------
// Entry Point
// ---------------------------------------------------------

export function run() {
    hookUpdate();
    hookButtonFriend();
    //hookStart(); // optional, left disabled like original
}

export function clearList() {
    posList.length = 0;
}

// ---------------------------------------------------------
// Hook: Start()  (currently unused, preserved for completeness)
// ---------------------------------------------------------

function hookStart() {
    const startMethod = CellPlayerListClass.method("Start");

    // startMethod.implementation = function () {
    //     selectedPlayerList = ListGeneric.inflate(PhotonPlayerClass).new();
    //     this.method<void>("Start").invoke();
    // };
}

// ---------------------------------------------------------
// Hook: Button_Friend()
// ---------------------------------------------------------

function hookButtonFriend() {
    const buttonFriendMethod = CellPlayerListClass.method("Button_Friend");

    buttonFriendMethod.implementation = function () {
        const photonPlayer = this.field("player").value as Il2Cpp.Object;
        const friendIcon = this.field("_UISprite_Friend").value as Il2Cpp.Object;

        // Check if player is already in list
        for (let i = 0; i < posList.length; i++) {
            if (posList[i]?.toString() === photonPlayer.toString()) {
                posList.splice(i, 1);
                return;
            }
        }
        
        // Add to list
        posList.push(photonPlayer);

        // Visual feedback
        if (!mod_Features) {
            setIconColor(friendIcon, "get_green");
        }
    };
}

// ---------------------------------------------------------
// Hook: Update()
// ---------------------------------------------------------

function hookUpdate() {
    const updateMethod = CellPlayerListClass.method("Update");

    updateMethod.implementation = function () {
        const friendIcon = this.field("_UISprite_Friend").value as Il2Cpp.Object;
        const photonPlayer = this.field("player").value as Il2Cpp.Object;

        // Default color
        setIconColor(friendIcon, "get_grey");

        // Highlight if in posList
        for (const entry of posList) {
            if (entry?.toString() === photonPlayer.toString()) {
                setIconColor(friendIcon, !mod_Features ? "get_green" : "get_blue");
            }
        }

        // Ban logic
        for (const banned of banList) {
            if (banned === photonPlayer.toString()) {
                PhotonNetworkClass.method("DestroyPlayerObjects")
                    .overload("PhotonPlayer")
                    .invoke(photonPlayer);

                setIconColor(friendIcon, "get_red");
            }
        }

        // Call original Update
        this.method<void>("Update").invoke();
    };
}

// ---------------------------------------------------------
// Utility: Set UI Icon Color
// ---------------------------------------------------------

function setIconColor(icon: Il2Cpp.Object, colorGetter: string) {
    const color = ColorClass.method<Il2Cpp.Object>(colorGetter).invoke();
    icon.method<void>("set_color").invoke(color);
}

// ---------------------------------------------------------
// Public Helpers
// ---------------------------------------------------------

export function inList(name: string): boolean {
    for (const entry of posList) {
        const entryName = entry
            ?.method<Il2Cpp.String>("get_name")
            .invoke()
            .toString()
            .trim();

        if (entryName === name) {
            return true;
        }
    }
    return false;
}

export function addBan(name: string) {
    banList.push(name);
}