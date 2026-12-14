<script setup>
import{ ref, watch, onMounted, onUnmounted } from 'vue'
import signIn from './components/signIn.vue'
import signUp from './components/signUp.vue'
import Store from '../src/components/Store.vue'
import Command from '../src/components/Command.vue'
import Help from '../src/components/Help.vue'
import { useRouter, useRoute } from 'vue-router' 
const router = useRouter()
const route = useRoute()

const userid = ref(-1)
const choice = ref('')
const choixCommande = ref(null)
const userName = ref('')
const userLastName = ref('')
const userEmail = ref('')
const userInsiderPoints = ref(0)
const isAdmin = ref(false)

watch(userid, async (newId) => {
  if (newId === -1) {
    // Si reset/déconnexion, on remet tout à zéro
    userName.value = ''
    userLastName.value = ''
    userEmail.value = ''
    userInsiderPoints.value = 0
    isAdmin.value = false
    return
  }

  try {
    const response = await fetch(`http://localhost:3000/api/insiders/${newId}`)
    if (response.ok) {
      const data = await response.json()
      userName.value = data.name
      userLastName.value = data.lastName
      userEmail.value = data.email
      userInsiderPoints.value = data.insiderPoints
      isAdmin.value = Boolean(data.admin)
      console.log ('admin :' ,data.admin)
    }
  } catch (err) {
    console.error('Erreur lors de la récupération du compte :', err)
  }


  router.push('/') // Redirige vers la page d'accueil après la connexion
})


function upd_IdLog(id){
  IdLog.value = id
}

function click(val){
  choice.value = val
  console.log(val)
  console.log('Current ID:', userid.value)
}

function jsp(val){
  console.log('login')
  console.log(val ==='login')
  return val === 'login'
}

function reset(){
  choice.value = ''
  userid.value = -1
  console.log('userid reset to -1')
  router.push('/') // Redirige vers la page d'accueil après la déconnexion
}

// Si on arrive sur /command ou /admin sans être connecté, retour à l'accueil
watch(() => route.path, (newPath) => {
  if (userid.value === -1 && (newPath === '/command' || newPath.startsWith('/admin'))) {
    router.push('/')
  }
}, { immediate: true })

</script>

<template>
    <header>
      <div class="header-brand">
        <img src="/logo.png" alt="Icon" id="logo" />
        <div class="logo-text">
          <h1>Lego Website</h1>
          <p>New construction for your home</p>
        </div>
      </div>
      <nav class="header-nav">
        <router-link to="/" class="button" @click="click('')">Home</router-link>
        <router-link to="/help" class="button" @click="click('help')">Help</router-link>
        <router-link to="/command" class="button" @click="click('command')" v-if="userid !== -1">My orders</router-link>
        <router-link v-if="isAdmin" to="/admin/delivery" class="button" @click="click('admin')">Admin</router-link>
        <button class="button" @click = "reset()" v-if="userid !== -1">Log out</button>
      </nav>
    </header>


    
    <main>

        <div v-show = "userid==-1" id="bloc-button">
            <div class="bloc-form">
                <button @click = "click('create')">Sign Up</button>
                <signIn v-if="choice === 'create'" @emitID="userid = $event; choice = ''"/> 
            </div>
            <div class="bloc-form"> 
                <button @click = "click('login')">Log In</button>
                <signUp v-if="choice === 'login'" @emitID="userid = $event; choice = ''"/> 
            </div>
        </div> 

        <div v-if = "userid!=-1">
            <p id="account_name">Welcome back {{userName}} {{userLastName}} ! </p>
            <p id="account_points">You have cumulate {{userInsiderPoints}} insiders points</p>
        </div>

        <router-view :userid="userid"></router-view>

        <Store v-if="choice === ''" :userId="userid" @commandClick="choixCommande = $event; choice = 'command'"/>

    </main>
</template>

<style scoped>
  .bloc-form{
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  #logo {          /* picture */
    height: 100px;
    width: fit-content;
  }

  .logo-text h1 {
    margin: 0;
    font-size: 50px;
    letter-spacing: 1px;
  }
  .logo-text p {
    margin: 0;
    font-size: 20px;
    color: #666;
  }
  #bloc-button {
    display: flex;
    align-items: flex-start;
    justify-content: center;
  }

  #account_name {
    font-size: x-large;
    text-align: left;
  }

  #account_points {
    text-align: right;
  }

</style>