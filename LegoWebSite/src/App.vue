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
// Watch for changes in the userid and fetch user details accordingly
watch(userid, async (newId) => {
  if (newId === -1) {
    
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


  router.push('/') 
})


function upd_IdLog(id){
  IdLog.value = id
}
// Function to handle navigation clicks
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


// Function to reset the user state and navigate to the home page
function reset(){
  choice.value = ''
  userid.value = -1
  console.log('userid reset to -1')
  router.push('/') 
}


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

        <div v-if="userid !== -1" class="account-banner">
                  <div class="account-welcome">
                    <span class="user-avatar">{{ userName.charAt(0) }}{{ userLastName.charAt(0) }}</span>
                    <div>
                      <p class="welcome-label">LEGO Insiders Member</p>
                      <h2 id="account_name">Welcome back, {{ userName }} {{ userLastName }}!</h2>
                    </div>
                  </div>

                  <div id="account_points" class="points-badge">
                    <span class="points-value">{{ userInsiderPoints }}</span>
                    <span class="points-label">Insiders points</span>
                  </div>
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

.account-banner {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 40px;
    width: 100%;
    box-sizing: border-box;
    background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
    border: 1px solid #e0e0e0;
    border-left: 6px solid #006cb7;
    border-radius: 12px;
    padding: 16px 24px;
    margin: 20px auto;
    max-width: 1100px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
  }

  .account-welcome {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .user-avatar {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background-color: #006cb7;
    color: #ffffff;
    font-weight: bold;
    font-size: 1.1rem;
    display: flex;
    align-items: center;
    justify-content: center;
    text-transform: uppercase;
  }

  .welcome-label {
    margin: 0 0 2px 0;
    font-size: 0.8rem;
    font-weight: bold;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: #006cb7;
  }

  #account_name {
    margin: 0;
    font-size: 1.35rem;
    color: #222;
  }

.points-badge {
    display: flex;
    flex-direction: column;
    align-items: center;
    flex-shrink: 0;
    background-color: #ffcf00;
    color: #111;
    padding: 10px 20px;
    border-radius: 10px;
    box-shadow: 0 2px 6px rgba(255, 207, 0, 0.35);
  }

  .points-value {
    font-size: 1.5rem;
    font-weight: 800;
    line-height: 1.1;
  }

  .points-label {
    font-size: 0.75rem;
    font-weight: bold;
    text-transform: uppercase;
    letter-spacing: 0.4px;
  }

</style>