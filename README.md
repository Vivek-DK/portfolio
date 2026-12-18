# Vivek D K, Portfolio

My personal portfolio. It shows the full-stack web apps I have built, where I have used each skill, and how to reach me.

**Live site:** [vivekdk-portfolio.vercel.app](https://vivekdk-portfolio.vercel.app/)

[![Portfolio preview: I build full-stack web apps that put AI to work](public/og.png)](https://vivekdk-portfolio.vercel.app/)

## Highlights

- **Angelic demo:** scans my portrait, turns in 3D as it works, then lets you try each suggested colour on my shirt, using the same colour maths as Angelic's try-on.
- **Task distribution demo:** switch an agent off or add tasks and see how the work is shared again. It follows the same rules as the real project.
- **Skills linked to projects:** every skill points to the work where I used it.
- **Contact form:** checks the details you enter and sends the message straight to my inbox.
- **Responsive layout:** works on phones, tablets and desktops.

The Angelic demo replays a saved result from the live app, so it does not upload or analyse any photo.

## Projects featured

| Project | What it does | Links |
| --- | --- | --- |
| Agents & Task Management System | Shares the contacts in an uploaded spreadsheet among agents automatically | [Live](https://agents-and-task-management-v1.vercel.app/), [Code](https://github.com/Vivek-DK/AgentsAndTaskManagement-v1) |
| Angelic | Finds the colours that suit your skin from a photo and lets you try them on your own clothes | [Live](https://angelic-viv.vercel.app/), [Code](https://github.com/Vivek-DK/angelic-ai-stylist) |
| AI Article Scraper & Rewriter | Studies the top-ranking pages for a topic and rewrites your article to compete | [Live](https://ai-article-scraper-rewriter.vercel.app/), [Code](https://github.com/Vivek-DK/AI-Article-Scraper-Rewriter) |
| Easy Stay | A front-end project for finding and listing holiday homes | [Live](https://viv-easystay.netlify.app/), [Code](https://github.com/Vivek-DK/Easy-Stay) |
| Trading Bot | Places orders on the Binance Futures test network from the command line | [Code](https://github.com/Vivek-DK/trading_bot) |

## Built with

| Area | Tools |
| --- | --- |
| Interface | React 19, plain CSS |
| Build | Vite 7, ESLint |
| Font | Anek Latin, self-hosted |
| Contact form | Web3Forms |
| Hosting | Vercel |

## Run it locally

You need Node.js 20.19 or later in version 20, or 22.12 or later.

```bash
git clone https://github.com/Vivek-DK/portfolio.git
cd portfolio
npm install
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173).

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm run build` | Creates the production build in `dist` |
| `npm run preview` | Serves the production build locally |
| `npm run lint` | Checks the code with ESLint |

## Project structure

```text
public/              Resume, favicon and preview image
src/
  App.jsx            Page sections
  data.js            Text, links, projects and skills
  styles.css         Styles and colours
  distribute.js      Task-sharing rules used in the demo
  face.js            Face geometry for the Angelic demo
  tryOn.js           Shirt recolouring for the Angelic demo
  landmarks.js       Face landmark points for the portrait
  components/        Header, demos and contact form
  assets/            Images
vercel.json          Lets links such as /projects open directly
```

Most of the content is in `src/data.js`, so projects, skills and links can be updated in one place.

To use the contact form in your own copy, replace `formKey` in `src/data.js` with your own [Web3Forms](https://web3forms.com) access key.

## Contact

I am looking for full-stack roles in Bengaluru or remote.

- Email: [vivek.dkrishnamurthy@gmail.com](mailto:vivek.dkrishnamurthy@gmail.com)
- LinkedIn: [linkedin.com/in/vivekdk1310](https://www.linkedin.com/in/vivekdk1310/)
- GitHub: [github.com/Vivek-DK](https://github.com/Vivek-DK)

## License

This project is licensed under the MIT License.
