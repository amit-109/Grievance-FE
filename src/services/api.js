
// import axios from 'axios'

// export const api = axios.create({
//   // baseURL: 'https://samarth-api.abhiworld.in/api'
//   baseURL:'https://samarth-uat.abhiworld.in/api'
// })

import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL
})

console.log('API BASE URL:', import.meta.env.VITE_API_BASE_URL)
