# Product Review Aggregator

> Front-end web app that lets users register, sign in (password or phone OTP) and browse products with aggregated ratings and reviews.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)

## Features

- Register and log in with username/password
- **Phone OTP login** (simulated in the browser)
- Dashboard with product catalogue, category filter and star ratings
- Rating and review **aggregation** per product
- Add, edit and delete products; data persisted in the browser (**IndexedDB**), users in **localStorage**
- Seed data generated on first load

> This is a client-side demo. Authentication and OTP run entirely in the browser and are **not secure**. Do not use real credentials.

## Project structure

```
my-webproject/
├── index.html
├── login.html
├── register.html
├── otp.html
├── dashboard.html
├── css/
│   └── styles.css
└── js/
    └── script.js
```

## Run

No build step. Open `index.html` in a browser, or serve the folder:

```bash
python -m http.server 8000      # http://localhost:8000
```
