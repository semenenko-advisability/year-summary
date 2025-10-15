require('dotenv').config()

const fs = require('fs')
const { JSDOM } = require("jsdom")
const queue = require('async/queue')
const bodyParser = require('body-parser')
const axios = require('axios');

const siteId = Number(process.env.SITE_ID) || 1;

const baseURL = 'https://russian.rt.com/'
const postsURl = baseURL + 'listing/type.News.category.sport/prepare/all-news/20/'
let pageNumber = 0;
let postCounter = 1;
const data = [];
const mainFolder = process.env.MAIN_FOLDER || '';

async function parse(url, isDetailed) {
    try {
        const dom = await JSDOM.fromURL(url)
        const d = dom.window.document;
        
        if(!isDetailed) {
            console.log(`Обработка страницы ${url}`)
            let posts = d.querySelectorAll('.card__heading_all-news:not(.card__heading_not-cover)')
            console.log(`Найдено ${posts.length} подходящих статей`)
            if (posts.length === 0) {
                pageNumber++;
                // console.log(pageNumber)
                q.push({url: postsURl + pageNumber, isDetailed: false});
            }
            for (let i = 0; i < posts.length; i++) {
                let post = posts[i]
                const link = post.querySelector('a.link.link_color')
                if (link) {
                  const detailedUrl = baseURL + link.getAttribute('href')
                  console.log(postCounter, detailedUrl)
                  if (postCounter === siteId) {
                    // console.log(postCounter, detailedUrl)
                    q.push({url: detailedUrl, isDetailed: true})
                    break;
                  } else {
                    postCounter++;
                  }
                }
                if ((i === posts.length - 1) && (data.length < siteId)) {
                    pageNumber++;
                    // console.log(pageNumber)
                    q.push({url: postsURl + pageNumber, isDetailed: false});
                }
            }
        } else {
            console.log(`Обработка статьи ${siteId} ${url}`)
            const postTitle = d.querySelector('h1.article__heading').textContent
            const postSubtitle = d.querySelector('.article__summary').textContent
            const postContent = d.querySelector('.article__text').innerHTML
            const strippedPostContent = postContent.replace(/<a\b[^>]*>/ig,"").replace(/<\/a>/ig, "").replace(/<div\b[^>]*>(.*?)<\/div>/ig,"")
            const postDate = d.querySelector('time.date').getAttribute('datetime')
            const postSlug = url.substring(url.indexOf("-") + 1)
            const postImageUrl = d.querySelector('img.article__cover-image').getAttribute('src')
            const postImageName = postImageUrl.substring(postImageUrl.lastIndexOf("/") + 1)
            downloadImage(postImageUrl, `${mainFolder}data/news/img/${postImageName}`);
            // let postUrl = post.querySelector('a.link.link_color').getAttribute('href')
            // let postSlug = postUrl.substring(postUrl.indexOf("-") + 1)
            // let postDate = post.postUrl
            // data.push({slug: postSlug, date: postDate,image: postImageName,title: postTitle, subtitle: postSubtitle, content: strippedPostContent});
            
            // console.log(JSON.stringify(newPost))
            fs.readFile(`${mainFolder}data/news/news.json`, function (err, data) {
                let json = JSON.parse(data);
                const postId = json.news.length + 1

                let newPost = 
                    {
                        id: postId,
                        slug: postSlug,
                        date: postDate,
                        image: postImageName,
                        title: postTitle,
                        subtitle: postSubtitle,
                        content: strippedPostContent
                    }
                // console.log(typeof(json.news))
                json.news.push(newPost);
                // json.assign([{"newPost": "hello"}]);

                fs.writeFile(`${mainFolder}data/news/news.json`, JSON.stringify(json),(err) => err && console.error(err))
            })

            // console.log(data)
        }
        // posts.forEach(book => {

        // })
        //проверка
        // console.log(posts.length)
    } catch (e) {
        console.log(e)
    } finally {
        // app.listen(PORT, () => {
        //     console.log(`Server started: http://localhost:${PORT}`)
        // })
    }
}

async function downloadImage(url, filename) {
    const response = await axios.get(url, { responseType: 'arraybuffer' });
  
    fs.writeFile(filename, response.data, (err) => {
      if (err) throw err;
      console.log('Image downloaded successfully!');
    });

}

const q = queue(async (data, done) => {
    await parse(data.url, data.isDetailed)
    done()
})

// if (process.argv[2] && process.argv[2] === '-parse') {

    q.push({url: postsURl + pageNumber, isDetailed: false});

    (async () => {
        await q.drain();
        // if (data.length) {
        //     // console.log(JSON.stringify(data, null, ' '));
        //     console.log(data.length);
        // }
    })()
// }