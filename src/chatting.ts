import "frida-il2cpp-bridge";

// ---------------------------------------------------------
// Assemblies & Class References
// ---------------------------------------------------------

const AssemblyCSharp = Il2Cpp.domain.assembly("Assembly-CSharp");

const RoomChat = AssemblyCSharp.image.class("Chatting");
const PhotonNetwork = AssemblyCSharp.image.class("PhotonNetwork");
const PhotonView = AssemblyCSharp.image.class("PhotonView");

// ---------------------------------------------------------
// State
// ---------------------------------------------------------

let pendingTranslated: string | null = null;

// ---------------------------------------------------------
// Entry Point
// ---------------------------------------------------------

export function run() {
    hookGetMessages();
}

// ---------------------------------------------------------
// Hook: OnGetMessages()
// ---------------------------------------------------------

function hookGetMessages() {
    const onGetMessages = RoomChat.method("OnGetMessages");

    onGetMessages.implementation = function (channelName, senders, messages) {
        const self = this;

        const msgArray = new Il2Cpp.Array(messages as Il2Cpp.Object);
        const raw = msgArray.get(0).toString().trim();

        // Remove color prefix and split into name + text
        const cleaned = raw.replace("[FF8A00]", "");
        const split = cleaned.split(": [-][FFFFFF]");

        const playerName = split[0];
        const text = split[1];

        // Auto-ban long messages
        if (text && text.length > 175) {
            if (typeof playerName === "string") {
                banPlayerByName(playerName);
                return;
            }
        }

        // Translation logic preserved but disabled
        // if (text) {
        //     translateText(text, (translated, err) => {
        //         if (err) return;
        //         if (translated) {
        //             pendingTranslated = translated;
        //             processTranslatedMessage(self, channelName, senders, playerName);
        //         }
        //     });
        // }

        return self.method("OnGetMessages").invoke(channelName, senders, messages);
    };
}

// ---------------------------------------------------------
// Ban Logic
// ---------------------------------------------------------

function banPlayerByName(name: string) {
    const players = PhotonNetwork.method("get_otherPlayers").invoke() as Il2Cpp.Array;

    for (let i = 0; i < players.length; i++) {
        const player = players.get(i) as Il2Cpp.Object;

        const pname = (player
            .method("get_name")
            .invoke() as Il2Cpp.String)
            .toString()
            .trim()
            .replaceAll('"', "");

        if (pname === name) {
            PhotonNetwork
                .method("DestroyPlayerObjects")
                .overload("PhotonPlayer")
                .invoke(player);

            // Ownership transfer logic preserved but disabled
            // const view = PhotonView.method("Find").invoke(player.method("get_ID").invoke());
            // view.method("TransferOwnership").overload("PhotonPlayer").invoke(PhotonNetwork.method("get_player").invoke());
        }
    }
}