import "frida-il2cpp-bridge";

// Feature Modules
import * as ButtonPet from "./button_pet";
import * as ChatInput from "./chat_input";
import * as ChatParticipant from "./chat_participant";
import * as InputID from "./input_id";
import * as NetworkingPeer from "./networking_peer";
import * as PlayerWolf from "./player_wolf_new";
import * as PlayerList from "./cell_player_list";
import * as RPCDamage from "./rpc_damage";
import * as ModMenu from "./mod_menu";
import * as PlayerWolfNetwork from "./player_wolf_network";
import * as MasterJoin from "./master_join";
import * as Chatting from "./chatting";
import * as PlayerHowl from "./player_howl";
import * as Guardians from "./guardians";
import * as PhotonNetwork from "./photon_network";
import * as RespawnAnimals from "./respawn_animals";
import * as Ragdoll_Animals from './ragdoll_animals';
import * as PhotonView from './photonView';
import { setOverallTheme } from "./theme_selector";
import * as Ratkin from "./create_ratkin";
import * as ButtonMenu from "./button_menu";

// Controlling AI
import * as Control from "./control_animals";

// Utility: Random Integer Generator
export function randomIntGenerator(min: number, max: number): number {
    const minValue = Math.ceil(min);
    const maxValue = Math.floor(max);
    return Math.floor(Math.random() * (maxValue - minValue + 1)) + minValue;
}
console.log("[*] Script loaded. Waiting 10 seconds for Unity to stabilize...");

    // Main Hook Initialization
    Il2Cpp.perform(() => {

        // Core UI / Interaction
        ButtonMenu.run();
        ButtonPet.run();
        ChatInput.run();
        ChatParticipant.run();
        ModMenu.createMenu();
        Chatting.run();
        InputID.run();

        // // Player Systems
        PlayerWolf.run();
        PlayerList.run();
        PlayerHowl.run();
        Control.run();
        // WolfFriend.run();
        

        // // Networking & RPC
        NetworkingPeer.run();
        RPCDamage.run();
        PlayerWolfNetwork.run();
        MasterJoin.run();
        PhotonNetwork.run();
        PhotonView.run();
        // CharacterHUDOnOff.run();

        // // World / Environment
        Guardians.run();
        RespawnAnimals.run();
        Ratkin.run();

        // Optional / Disabled
        // Ragdoll_Animals.run();
        // HackChecks.run();

        setOverallTheme(0);
    });
// Methods you do NOT want logged
// const ignoreMethods = [
//     "Update",
//     // "LateUpdate",
//     "FixedUpdate",
//     // "ReceiveNext",
//     // "Get",
//     // "get_",
//     // "Radar",
//     // "Deserialize",
//     // "Serialize",
//     // ".ctor",
//     // "Stream"   // example — add whatever you want
// ];
// Clases you  want logged
// const viewClasses = [
//     "MoveOnGround",
//     "Player_Position"
// ];

// Il2Cpp.trace()
//     .assemblies(Il2Cpp.domain.assembly("Assembly-CSharp"))
//     // .assemblies(Il2Cpp.domain.assembly("UnityEngine.AnimationModule"))
//     .filterClasses(classes => { 
//         return viewClasses.some(name => classes.name.includes(name));
//     }) 
//     .filterMethods(method => {
//         return !ignoreMethods.some(name => method.name.includes(name));
//     })
//     .and()
//     .attach()