<script setup>
    import { ref, nextTick } from 'vue'

    const decisionTree = {
        root: {
            botText: "Hello! How can I assist you today? Please choose an option below.",
            options: [
                { label: "I have issues with pieces of my set", next: "pieces" },
                { label: "My order has issues", next: "order" },
                { label: "I need advice on which product to buy", next: "advice" }
            ]
        },
        pieces: {
            botText: "Okay, what is the issue with your Lego set?",
            options: [
                { label: "I am missing pieces from my set", next: "missing_pieces" },
                { label: "I broke a piece", next: "broken_pieces" },
                { label: "Go back to the beginning", next: "root" }
            ]
        },

        missing_pieces: {
            botText: "No worries! You can go to the lego store nearest you to pick up the missing pieces or an employee will send you the missing pieces for free within 5 days.",
                options: [
                    { label: "Thank you, it's resolved!", next: "root" },
                    { label: "I have another problem", next: "root" }
                ]
        },

        broken_pieces: {
            botText: "Broken pieces can be replaced through customer service. Would you like to open a ticket?",
                options: [
                { label: "Yes, open a ticket", next: "ticket" },
                { label: "No, thank you", next: "root" }
            ]
        },
  
        order: {
            botText: "What is the issue with your order?",
            options: [
                { label: "Where is my order?", next: "suivi_order" },
                { label: "I want to cancel it", next: "cancel_order" },
                { label: "Go back to the beginning", next: "root" }
            ]
        },

        suivi_order: {
            botText: "You can track your package from your customer area, section 'My Orders'.",
            options: [{ label: "Understood, thank you!", next: "root" }]
        },

        cancel_order: {
            botText: "You can cancel your order from your customer area, section 'My Orders'.",
            options: [{ label: "Understood, thank you!", next: "root" }]
        },

        advice: {
            botText: "What kind of advice do you need?",
            options: [
                { label: "I want to know which set is best for me", next: "best_set" },
                { label: "I want to know which set is best for my child", next: "best_set_child" },
                { label: "Go back to the beginning", next: "root" }
            ]
        },

        best_set: {
            botText: "If you are a beginner, we recommend starting with a set with less than 500 pieces. Choose a set that matches your interests, Lego has a wide range of themes!",
            options: [{ label: "Understood, thank you!", next: "root" }]
        },

        best_set_child: {
            botText: "The Lego Duplo series is perfect for children under 5 years old. For children between 5 and 12 years old, we recommend the Lego City or Lego Friends series. For teenagers, we recommend the Lego Technic or Lego Creator series.",
            options: [{ label: "Understood, thank you!", next: "root" }]
        },

        ticket: {
            botText: "An agent will contact you. Please send an email to support@lego.com.",
            options: [{ label: "Finish the discussion", next: "root" }]
        }
    }

    const messages = ref([
        {sender: 'bot', text: decisionTree.root.botText}
    ]) 

    const currentOptions = ref(decisionTree.root.options)

    const chatContainer = ref(null)

    async function selectOption(option) {
        messages.value.push({ sender: 'user', text: option.label })
        currentOptions.value = []

        setTimeout(async() => {
            const responseText = decisionTree[option.next]
            if (responseText){
                messages.value.push({ sender: 'bot', text: responseText.botText })
                currentOptions.value = responseText.options
            } else {
                messages.value.push({ sender: 'bot', text: "Désolé, je n'ai pas compris." })
            }

            await nextTick()
            if (chatContainer.value) {
                chatContainer.value.scrollTop = chatContainer.value.scrollHeight
            }

        }, 1000)
    }

    function resetChat() {
        messages.value = [
        { sender: 'bot', text: decisionTree.root.botText }
        ]
  
        currentOptions.value = decisionTree.root.options
  
        if (chatContainer.value) {
            chatContainer.value.scrollTop = 0
        }
    }
</script>

<template>
    <main>
        <div id="bloc-chat">
            <div id="chat-window" ref="chatContainer">
                <div v-for="(msg, index) in messages" :key="index" class="['message', msg.sender]">
                    <span class="sender">{{ msg.text }}:</span>
                </div>
            </div> 
            <div id="chat-options" v-if="currentOptions.length > 0">
                <p> Choose an issue or contact directly the hotline: 1-800-LEGO </p>
                <button v-for="option in currentOptions" :key="option.label" @click="selectOption(option)" id="btn-option">
                    {{ option.label }}
                </button>

            </div>
            <div id="chat-options">
                <button  id="btn-option" @click="resetChat()">Reset</button>
            </div>
        </div>
    </main>
</template>

<style scoped>
    #bloc-chat {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 100vh;
    }

    #chat-window {
        width: 400px;
        height: 300px;
        border: 1px solid #000000;
        background-color: #d8d2d2;
        padding: 10px;
        overflow-y: auto;
        margin-bottom: 10px;
    }

    .message {
        margin-bottom: 10px;
    }

    .message.bot {
        text-align: left;
    }

    .message.user {
        text-align: right;
    }

    #chat-options {
        display: flex;
        justify-content: space-between;
        width: 400px;
        align-items: flex-start;
        flex-direction: column;
        padding: 10px;
    }
    #btn-option {
        display: inline-block;      
        width: fit-content;         
        padding: 0.65rem 1.4rem;   
        font-family: inherit;
        font-size: large;
        font-weight: 600;
        letter-spacing: 0.02em;
        color: #ffffff;
        border: none;
        border-radius: 10px;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(5, 84, 174, 0.25);
        background: linear-gradient(135deg, #cf1e1e, #a40c0c);
        text-align: center;        
    }
</style>