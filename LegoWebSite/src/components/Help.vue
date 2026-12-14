<script setup>
    import { ref, nextTick } from 'vue'
// Define the decision tree for the chatbot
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
// Initialize the current options to the root options
    const currentOptions = ref(decisionTree.root.options)
// Reference to the chat container for scrolling
    const chatContainer = ref(null)
// Function to handle the selection of an option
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
// Function to reset the chat to the initial state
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
                <div v-for="(msg, index) in messages" :key="index" :class="['message', msg.sender]">
                    <span class="sender">{{ msg.sender === 'bot' ? 'Bot' : 'You' }} : </span> {{ msg.text }}
                </div>
            </div> 

            <div id="chat-options" v-if="currentOptions.length > 0">
                <p class="options-title">Choose an issue or contact directly the hotline: 1-800-LEGO</p>
                
                <div class="buttons-group">
                    <button v-for="option in currentOptions" :key="option.label" @click="selectOption(option)" class="btn-option">
                        {{ option.label }}
                    </button>
                </div>
            </div>

            <div class="reset-container">
                <button class="btn-option reset-btn" @click="resetChat()">Reset</button>
            </div>
        </div>
    </main>
</template>

<style scoped>
    #bloc-chat {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding-top: 40px; 
        min-height: 100vh;
    }

    #chat-window {
        width: 100%;
        max-width: 600px;
        height: 300px;
        border: 1px solid #ccc;
        background-color: #f5f5f5;
        padding: 15px;
        border-radius: 10px;
        overflow-y: auto;
        margin-bottom: 20px;
        box-shadow: 0 4px 10px rgba(0,0,0,0.05);
    }

    .message {
        margin-bottom: 10px;
        padding: 8px 12px;
        border-radius: 8px;
        max-width: 80%;
    }

    .message.bot {
        background-color: #e5e5ea;
        align-self: flex-start;
        text-align: left;
    }

    .message.user {
        background-color: #dc5555;
        color: white;
        align-self: flex-end;
        text-align: right;
        margin-left: auto;
    }

    .sender {
        font-weight: bold;
        font-size: 12px;
        display: block;
        margin-bottom: 2px;
    }

    #chat-options {
        display: flex;
        flex-direction: column; 
        align-items: center;
        width: 100%;
        max-width: 800px;
        gap: 15px;
    }

    .options-title {
        font-size: 16px;
        font-weight: 600;
        text-align: center;
        margin: 0;
        color: #333;
    }

    .buttons-group {
        display: flex;
        flex-wrap: nowrap; 
        justify-content: row;
        gap: 15px;
        width: 100%;
    }

    .btn-option {
        margin: 0; 
        padding: 0.6rem 1.8rem;
        align-items: center;
        font-size: 16px;
        text-decoration: none; 
        transition: transform 0.2s ease, box-shadow 0.2s ease;
        background-color: #280505;
        color:rgb(255, 255, 255);
        border-radius: 999px;
        display: inline-flex;
        align-items: center;
        justify-content: center; 
        font-family: inherit;
        font-weight: 600;
        letter-spacing: 0.02em;
        border: 2px solid var(--border);
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(5, 84, 174, 0.25);
        height: auto;     
        min-height: 45px;  
        width: fit-content; 
    }
    

    .btn-option:hover {
        transform: translateY(-2px);
    }

    .reset-container {
        margin-top: 20px;
    }

    .reset-btn {
        background: #666;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
    }
</style>