import "frida-il2cpp-bridge";
import { randomIntGenerator } from "./index";
import { name, tail } from "./color_names";
import { mod_BannerChatOn, mod_StealName } from "./mod_menu";
import { textGrad } from "./text_gradient";

// ---------------------------------------------------------
// Assemblies & Class References
// ---------------------------------------------------------

const AssemblyCSharp = Il2Cpp.domain.assembly("Assembly-CSharp");
export const ChatInput = AssemblyCSharp.image.class("ChatInput"); // keep original export name

const mscorlibImage = Il2Cpp.domain.assembly("mscorlib").image;
const StringClass = mscorlibImage.class("System.String");

const PhotonView = AssemblyCSharp.image.class("PhotonView");
const PhotonNetwork = AssemblyCSharp.image.class("PhotonNetwork");
const PhotonTargets = AssemblyCSharp.image.class("PhotonTargets");

const UnityCore = Il2Cpp.domain.assembly("UnityEngine.CoreModule");
const GameObject = UnityCore.image.class("UnityEngine.GameObject");

const SystemObject = Il2Cpp.corlib.class("System.Object");

// ---------------------------------------------------------
// Entry Point
// ---------------------------------------------------------

export function run() {
    hookStart();
    hookSetTextColor();
    hookBlockHowling();
    hookBlockJoinMessage();
    hookSendChatMessage();
    hookSendHowlMessage();
}

// ---------------------------------------------------------
// Hooks
// ---------------------------------------------------------

function hookStart() {
    const start = ChatInput.method("Start");

    start.implementation = function () {
        this.method("Start").invoke();
        this.field("characters").value = Il2Cpp.array(StringClass, []);
    };
}

function hookSendHowlMessage() {
    const howlMsg = ChatInput.method("Send_Howl_Message");

    howlMsg.implementation = function (target) {
        this.field("player_ID").value = Il2Cpp.string(
            name().toString().replaceAll('"', "")
        );
        this.method("Send_Howl_Message").invoke(target);
    };
}

function hookSendChatMessage() {
    const chat = ChatInput
        .method("SendChatMessage")
        .overload("System.String", "PhotonMessageInfo");

    chat.implementation = function (text, msgInfo) {
        // call original
        chat.invoke(text, msgInfo);
    };
}

function hookSetTextColor() {
    const removeCE = "[/u][/i][/sup][/sub][/s][/b]";
    const Set_Text_Color = ChatInput.method("Set_Text_Color");

    // IMPORTANT: no fake `this` parameter here
    Set_Text_Color.implementation = function (player_flag, text): Il2Cpp.String {
        const typedText = text.toString().replaceAll('"', "");

        if (mod_BannerChatOn) {
            BannerMessage(typedText);
            return Il2Cpp.string("");
        }

        if (mod_StealName) {
            const players = PhotonNetwork
                .method<Il2Cpp.Array>("get_otherPlayers")
                .invoke();

            const stealPlayer = players.get(
                randomIntGenerator(0, players.length - 1)
            ) as Il2Cpp.Object;

            const stealName = stealPlayer
                .method<Il2Cpp.String>("get_name")
                .invoke()
                .toString()
                .replaceAll('"', "");

            return Il2Cpp.string(`${stealName}: [ffffff]${typedText}`);
        }

        const displayName = name().toString().replaceAll('"', "");//(this.field("player_ID").value as Il2Cpp.String).toString().replaceAll('"', "");
        const gradientText = gradientTxt(typedText)
            .toString()
            .replaceAll('"', "");
        const tailText = tail().toString().replaceAll('"', "");

        return Il2Cpp.string(
            `${removeCE}${displayName} [/b]${gradientText}${tailText}`
        );
    };
}

function hookBlockHowling() {
    const Net_Wolf_Howl = ChatInput.method("Net_Wolf_Howl");

    Net_Wolf_Howl.implementation = function (_howl_player) {
        // Do nothing
        // const methodAdd = Net_Wolf_Howl.virtualAddress;
        // const baseAdd = Process.getModuleByName("libil2cpp.so").base
        // console.log("Wolf Howl VA >> ", methodAdd)
        // console.log("Wolf Howl RVA >> ", methodAdd.sub(baseAdd) )
        // console.log("Base Add >> ", baseAdd)
    };
}

function hookBlockJoinMessage() {
    const Send_Join_Msg = ChatInput.method("Send_Join_Message");

    Send_Join_Msg.implementation = function (_name) {
        // Do nothing
    };
}

// ---------------------------------------------------------
// Banner Message
// ---------------------------------------------------------

export function BannerMessage(text: string, onlyme: boolean = false) {
    const me = GameObject
        .method("FindWithTag")
        .invoke(Il2Cpp.string("Player")) as Il2Cpp.Object;

    const myTransform = me
        .method<Il2Cpp.Object>("get_transform")
        .invoke();

    const myTransformRoot = myTransform
        .method<Il2Cpp.Object>("get_root")
        .invoke();

    const myView = myTransformRoot
        .method<Il2Cpp.Object>("GetComponent")
        .inflate(PhotonView)
        .invoke();

    const msg = gradientTxt(text).toString().replaceAll('"', "");

    const chatArgsArray = Il2Cpp.array(SystemObject, [
        Il2Cpp.string(msg),
    ]);
    if(onlyme){
        const rpc = myView
        .method<void>("RPC")
        .overload("System.String", "PhotonPlayer", "System.Object[]");

        const myPhotonPlayer = PhotonNetwork.method("get_player").invoke() as Il2Cpp.Object;
        rpc.invoke(
            Il2Cpp.string("Net_Show_Hunter"),
            myPhotonPlayer,
            chatArgsArray
        );
        return;
    }
    const rpc = myView
        .method<void>("RPC")
        .overload("System.String", "PhotonTargets", "System.Object[]");

    const allTargets = PhotonTargets.field("All").value;

    for (let i = 0; i < 5; i++) {
        rpc.invoke(
            Il2Cpp.string("Net_Show_Hunter"),
            allTargets,
            chatArgsArray
        );
    }

}

// ---------------------------------------------------------
// Gradient Text
// ---------------------------------------------------------

let gradientIdx = 0;

function gradientTxt(origText: string): Il2Cpp.String {
    let gradText = "";

    const gradArray = textGrad();

    for (const char of origText) {
        gradientIdx =
            gradientIdx < gradArray.length - 1 ? gradientIdx + 1 : 0;

        const entry = gradArray[gradientIdx];

        if (typeof entry === "string") {
            gradText += entry + char;
        }
    }

    return Il2Cpp.string(gradText);
}