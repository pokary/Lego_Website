<script setup>
    import { computed } from 'vue'
    import { useRoute, useRouter } from 'vue-router'
    import { ref } from 'vue';
    import { legoAvailable } from '@/legoBDD.js'

    // Router object 
    const route = useRoute()
    const router = useRouter()

    // Extract the ID   
    const LegoId = computed(() => parseInt(route.params.id))

    // Searching the book 
    const book = computed(() => {
    return props.books.find(b => b.id === bookId.value)
    })

    const emit = defineEmits(['delete-book'])
    const showVerif = ref(false)
    function DeleteBook() {
        emit('delete-book', book.value.id)
        showVerif.value = false 
        router.push('/')
    }
</script>


<template>
   <div>
        <div class="links"> 
        <router-link :to="`/`" class="details-link"> Back to My Shelf  </router-link>
        </div> <br>

        <div class="book-card" v-if="book">
            <div class="book-card-header">
                <span class="direction"> Book Details </span>
                <h2> {{book.title}} </h2>
            </div>
            <div class="book-card-body">
                <p><strong>Author :</strong> {{book.author}}</p>
                <p><strong>Genre :</strong> {{book.genre}}</p>
                <p><strong>Status :</strong> {{book.status}}</p>
                <p><strong>Notes :</strong> {{book.notes}}</p>
                <div class="actions-buttons">
                    <button id="delete_button" @click="showVerif = true">Delete book</button>
                    <router-link id="edit_button":to="`/books/${book.id}/edit`" class="btn-edit">Edit book</router-link>
                </div>
                <div v-if="showVerif" class="messageVerif">
                    <p> Remove <strong> {{ book.title }}</strong> definitively from your shelf ?</p>
                    <button @click="DeleteBook" id="delete_button">Confirm Delete</button>
                    <button @click="showVerif = false" id="edit_button">Keep Book</button>
                </div>
            </div>
        </div>

        <div v-else>
            <p> Book not found. </p>
            <p>The book you are looking for doesn't exist on your shelf.</p>
        </div>
   </div>

</template>