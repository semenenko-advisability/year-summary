require("dotenv").config();
const conf = require("./config");

const fs = require("fs");
const pug = require("pug");
const express = require("express");
// const jsdom = require("jsdom")
// const mailer = require('./nodemailer')
// const bodyParser = require('body-parser')

const blogFile = fs.readFileSync("./data/blog/blog.json", "utf8");
const webmasters = fs.readFileSync("./data/webmasters.json", "utf8");
const webmasters2023 = fs.readFileSync("./data/webmasters-2023.json", "utf8");
const blogData = JSON.parse(blogFile).post.filter((obj) => {
  return obj.isPublished === true;
});
const webmastersData = JSON.parse(webmasters);
const webmastersData2023 = JSON.parse(webmasters2023);

let newObj = {
  webmasters: [],
  offers: [],
  geo: [],
};

for (let i = 0; i < webmastersData.data.length; i++) {
  let post = webmastersData.data[i];

  for (let i = 1; i <= 12; i++) {
    post[6][i] = post[6][i] || 0;
  }

  let quartersProfit = {
    1: post[6][1] + post[6][2] + post[6][3],
    2: post[6][4] + post[6][5] + post[6][6],
    3: post[6][7] + post[6][8] + post[6][9],
    4: post[6][10] + post[6][11] + post[6][12],
  };

  let quartersPercent = structuredClone(quartersProfit);

  let arr = Object.values(quartersPercent);
  let max = Math.max(...arr);

  let maxQuarter = arr.indexOf(max) + 1;

  for (let i = 1; i <= Object.keys(quartersPercent).length; i++) {
    quartersPercent[i] = Number(((quartersPercent[i] / max) * 100).toFixed(1));
  }

  let profitByMonths2024 = webmastersData.data[i][6];
  let profitByMonths2023 = [];
  // console.log(profitByMonths2024);

  for (let j = 0; j < webmastersData2023.data.length; j++) {
    let post = webmastersData2023.data[j];

    if (post[0] == webmastersData.data[i][0]) {
      profitByMonths2023 = post[6];
    }
  }

  let Profit2023 = Object.values(profitByMonths2023).reduce((accumulator, value) => {
    return accumulator + value;
  }, 0);

  let Profit2024 = Object.values(profitByMonths2024).reduce((accumulator, value) => {
    return accumulator + value;
  }, 0);

  let growPercent = Number(((Profit2024 / Profit2023 - 1) * 100).toFixed(0));

  // if (growPercent > 0 && isFinite(growPercent)) {
  //   growPercent = `+${growPercent}%`;
  // }
  if (growPercent < 0 && isFinite(growPercent)) {
    // growPercent = `${growPercent}%`;
    growPercent = null;
  }

  let geo = Object.keys(post[8]);
  geo = geo.filter((e) => e !== "RU" && e !== "KZ");

  let topOffer = Object.keys(post[9])[0];

  let profitByMonthArr = Object.values(post[6]);
  let topMonthProfit = Math.max(...profitByMonthArr);
  let topMonth = profitByMonthArr.indexOf(topMonthProfit) + 1;

  let bigmacVariation;
  let otherVariation;
  if (topMonthProfit < 50000) {
    bigmacVariation = 1;
    otherVariation = 1;
  } else if (topMonthProfit < 100000) {
    bigmacVariation = 2;
    otherVariation = 2;
  } else if (topMonthProfit < 200000) {
    bigmacVariation = 3;
    otherVariation = 3;
  } else if (topMonthProfit < 1000000) {
    bigmacVariation = 3;
    otherVariation = 4;
  } else {
    bigmacVariation = 3;
    otherVariation = 5;
  }

  function getRandomInt(min, max) {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min + 1)) + min;
  };
  // managerId = getRandomInt(1, 8);
  managerId = 1;

  // newObj.webmasters.push({ id: i + 1, name: webmastersData.data[i][0], quartersProfit: quartersProfit, quartersPercent: quartersPercent });
  // newObj.webmasters.push({ id: i + 1, name: webmastersData.data[i][0], quartersPercent: quartersPercent, maxQuarter: maxQuarter, newOffers: webmastersData.data[i][1], profitByMonths2023: profitByMonths2023, profitByMonths2024: profitByMonths2024, Profit2023: Profit2023, Profit2024: Profit2024, growPercent: growPercent });
  newObj.webmasters.push({
    id: i + 1,
    name: webmastersData.data[i][0],
    // quartersPercent: quartersPercent,
    maxQuarter: maxQuarter,
    newOffers: webmastersData.data[i][1],
    growPercent: growPercent,
    geo: geo,
    topOffer: topOffer,
    // topOfferCategory: "",
    // months: post[6],
    topMonth: topMonth,
    // topMonthProfit: topMonthProfit,
    bigmacVariation: bigmacVariation,
    otherVariation: otherVariation,
    managerId: managerId,
  });
  // newObj.offers.push(webmastersData.data[i][9]);
  newObj.geo.push(webmastersData.data[i][0]);
  // newObj.offers.push(Profit2024);
}

let uniqueKeys = Object.keys(
  newObj.geo.reduce(function (result, obj) {
    return Object.assign(result, obj);
  }, {})
);

// newObj.geo = [];
// newObj.geo.push(uniqueKeys);

fs.writeFile("quarters.json", JSON.stringify(newObj), "utf8", function () {});

// console.log(JSON.stringify(newObj));
// console.log(webmastersData);

// const newsLimit = conf.newsLimit;

const app = express();

app.set("view engine", "pug");
app.set("views", __dirname + "/layout/pages");
app.use(express.static(__dirname));

app.get("/", (req, res) => {
  let data = { webmastersData };
  res.render("index", { title: conf.siteTitle, webmastersData, blogData, conf });
});

app.get("/:slug", (req, res) => {
  let post = webmastersData.data.find((x) => x[10] == req.params.slug);
  // res.json({params: result})
  res.render("blog-publication", { post, webmastersData, blogData, conf });
});

app.get("/about", (req, res) => {
  res.render("about", { title: "Обо мне", webmastersData, conf });
});

app.get("/blog", (req, res) => {
  res.render("blog", { title: "Блог", webmastersData, conf });
});

// app.get('/news', (req, res) => {
//     res.render('news', req.body)
// })

app.get("/news", (req, res) => {
  res.render("news", { title: "Новости", newsLimit, webmastersData, conf });
});

// app.get('/news/:id', (req, res) => {
//     let params = req.params
//     res.render('news-publication', { title: webmastersData.news[params.id - 1].title, params, webmastersData, conf})
// })

app.get("/news/:slug", (req, res) => {
  let post = webmastersData.news.find((x) => x.slug == req.params.slug);
  // res.json({params: result})
  res.render("news-publication", { title: post.title, post, webmastersData, conf });
});

// app.get('/blog/:id', (req, res) => {
//     let params = req.params
//     res.render('blog-publication', { title: blogData.post[params.id - 1].title, params, conf })
// })

app.get("/blog/:slug", (req, res) => {
  let post = blogData.find((x) => x.slug == req.params.slug);
  let referrer = req.headers.referer;
  res.render("blog-publication", { title: post.title, post, webmastersData, referrer, conf });
});

// Редирект для постов
// app.use("/blog/:id",function (req, res) {
//     let params = req.params
//     requestedPost = blogData.post[params.id-1];
//     if (requestedPost.url && requestedPost.token) {
//         redirectUrl = requestedPost.url + "?erid=" + requestedPost.token;
//         res.redirect( redirectUrl )
//     } else {
//         res.render('blog-publication', { params, blogData })
//     }
// });

app.get("/news/page/:id", (req, res) => {
  let params = req.params;
  res.render("news-pagination", { title: "Новости", params, newsLimit, webmastersData, conf });
});

// Обработка ошибок на сайте
// app.use(function(err, req, res, next) {
//     if (err) {
//         console.log('Ошибка. Запрошена несуществующая страница:', req.protocol + '://' + req.get('host') + req.originalUrl);
//         res.redirect('/');
//         // console.log(err.stack)
//     }
// });

app.use(function (req, res, next) {
  res.status(404).redirect("/");
  // console.log('Страница не найдена:', req.protocol + '://' + req.get('host') + req.originalUrl);
});

const PORT = process.env.PORT || 3001;
// let user = undefined
// const site = conf.siteName

app.listen(PORT, () => {
  console.log(`Server started: http://localhost:${PORT}`);
});

// let html = pug.renderFile('layout.pug');
// fs.writeFileSync('index.html', pug.renderFile('layout/pages/layout.pug', { basedir: 'layout' }));т

// fs.writeFileSync('index.html', pug.renderFile('layout/pages/index.pug', { title: 'ИП Лагутенкова' }));
// fs.writeFileSync('about.html', pug.renderFile('layout/pages/about.pug', { title: 'Обо мне' }));
// fs.writeFileSync('blog.html', pug.renderFile('layout/pages/blog.pug', { title: 'Блог' }));
// fs.writeFileSync('news.html', pug.renderFile('layout/pages/news.pug', { title: 'Новости' }));
// fs.writeFileSync('blog-publication.html', pug.renderFile('layout/pages/blog-publication.pug', { title: 'Обзор сайта АКЦ' }));
// fs.writeFileSync('news-publication.html', pug.renderFile('layout/pages/news-publication.pug', { title: '47% бетторов ставят на победу «Сочи» над «Пари НН» в РПЛ' }));

// fs.writeFileSync('index.html', pug.renderFile('layout/pages/index.pug'));
// fs.writeFileSync('about.html', pug.renderFile('layout/pages/about.pug'));
