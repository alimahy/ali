/* Career data for the timeline and the CV section. Lifted from ../index-2d.html (ERAS). */
window.ERAS = [
 { id:"code", years:"2014 – 2017", name:"Code first",
   sub:"Before any of the design work: a Computer Science degree and the first apps that shipped.",
   nodes:[
    { kind:"job", years:"2014 – 2016", role:"Application Developer", org:"Microsoft internship and SCCI-CU Appsplash",
      more:["Developed Windows Store and Windows Phone apps and cross-platform mobile applications while studying Computer Science."] },
    { kind:"study", years:"Graduated 2017", role:"B.Sc. in Computer Science", org:"Akhbar El Youm Academy" },
    { kind:"job", years:"2017 – 2018", role:"Uber rider support", org:"ECCO Outsourcing" }
   ]},
 { id:"print", years:"2018 – 2021", name:"Print and advertising",
   sub:"Four employers in four years: travel, exhibitions, a culture centre and an ad agency. Ink, deadlines and a TV spot.",
   nodes:[
    { kind:"job", years:"2018", role:"Graphic Designer", org:"Tapis Rouge Voyage" },
    { kind:"job", years:"2018 – 2019", role:"Graphic Designer", org:"Zain Exhibition",
      more:["Designed branding, print, and exhibition materials for ISF North Africa, plus a TV spot aired on ONSPORT."] },
    { kind:"job", years:"2019 – 2021", role:"Senior Graphic Designer", org:"Egyptian Culture Center",
      more:["Designed digital campaigns and educational materials, and improved the UI of the center's digital platforms."],
      side:[["Zain Exhibition","return project · 2020"],["Pawtastic","part-time · 2020 – 2021"],["Optimus Institute","part-time · 2021"]] },
    { kind:"job", years:"2021", role:"Senior Graphic Designer", org:"Vision 22 Advertising",
      more:["Produced print and digital advertising campaigns; specialized in branding, social content, and motion graphics."] }
   ]},
 { id:"brand", years:"2021 – 2024", name:"Brand systems",
   sub:"From single pieces to whole identities: cosmetics, packaging, and property launches, then the first Art Director title.",
   nodes:[
    { kind:"job", years:"2021 – 2022", role:"Senior Graphic Designer", org:"Ongoing group: Green Diamond, Ingenious, Goldal, Upping Agency",
      more:["Designed brand identity, packaging, and product visuals for Green Diamond's Beaulthy cosmetics line, identity and print for Ingenious and Goldal, and branding and logo animation for Upping Agency clients."],
      side:[["Adams","freelance · 2022"],["Domeska","freelance · 2022"],["C.A.F Swimming Baby","2022"]] },
    { kind:"job", years:"2022 – 2024", role:"Senior Graphic Designer", org:"Centro Real Estate",
      more:["Owned branding, identity, and marketing design across residential and commercial property launches."],
      side:[["Casper Restaurant","freelance · 2023"],["Velvet Chocolate","freelance · 2023 – 2024"]] },
    { kind:"job", years:"2024", role:"Art Director", org:"Zawaya",
      more:["Designed the rebrand, stationery, print, and social campaigns, plus Property Road Show event materials."],
      side:[["New Era Dental Clinic","freelance · 2024"]] }
   ]},
 { id:"product", years:"2024 – 2025", name:"Product design",
   sub:"Two investment platforms for the Saudi market, one design system, and the busiest stretch of side work so far.",
   nodes:[
    { kind:"job", years:"2024 – 2025", role:"Senior Product Designer", org:"Takamol Advanced",
      more:["Led UI/UX design and art direction for RealForsa.sa and RealInvestmentSA.com, two real-estate investment platforms serving the Saudi market, with product screens in Arabic and English.",
            "Adapted layouts and components for right-to-left reading, including Arabic typography.",
            "Ran user research and produced personas, wireframes, and interactive prototypes to validate flows before development.",
            "Built and maintained the design system (components, tokens, and accessibility standards) used across both products.",
            "Partnered with product managers and engineers in Agile sprints, improving user flows and interaction quality across both platforms."],
      side:[["MOC Conference, Ministry of Petroleum","freelance · 2024"],["Kovanoo","part-time · 2024 – 2025"],["Tadla","part-time · 2024"],
            ["Portafoto","freelance · 2024"],["Coldwell Banker","part-time · 2024"],["Le reve","freelance · 2024"],
            ["Anas Stones","freelance · 2024"],["Tavira","freelance · 2024 – 2025"],["Reda Electric","freelance · 2025"]] }
   ]},
 { id:"now", years:"2025 – now", name:"Design, code and AI",
   sub:"The degree and the design years meet. I design the product, direct the brand, and ship the code myself, with AI as the production tool.",
   nodes:[
    { kind:"study", years:"2025", role:"Independent study", org:"AI and automation",
      more:["Self-directed training in AI tools (prompting, agent and workflow design, and AI-assisted design and development) applied directly to part-time client work for Sultan Palace Restaurant."],
      side:[["Sultan Palace Restaurant","part-time · 2025"]] },
    { kind:"job", years:"2025 – 2026", role:"Art Director", org:"Damora & iBuild",
      more:["Owned master brand guidelines for both Damora and iBuild under a shared group, ensuring visual consistency across all touchpoints.",
            "Led creative direction on campaign visuals with the marketing team, from concept to final asset.",
            "Directed and produced 8+ photo and video shoots: briefing crews, art-directing on set, and overseeing post-production."] },
    { kind:"job", years:"2026 – now", role:"Senior Product Designer & Technical Director", org:"Cycle Middle East",
      more:["Designed and built healthyorganicshow.com for the Healthy & Organic Show 2027, an international food exhibition in Cairo: a bilingual (Arabic and English) site with stand booking, floor plan, and visitor and VIP registration.",
            "Designed and built the show's back-office system, in use by the sales team since October 2026: 600+ leads, 15 contracts issued, a 168-stand floor plan, payment tracking, QR badge scanning, and 650 automated emails.",
            "Designed and built cycle-me.com from concept through deployment: bilingual corporate website, role-based client portals, admin CMS, and CRM integration.",
            "Designed and built Cycle's internal sales portal: 5,700+ companies across 120+ exhibitions, a sales CRM, and 20 users.",
            "Own all brand and graphic-design output across marketing channels and sales collateral, and built the presentation and pitch system the sales team runs on."],
      stack:"Node.js · Express · MariaDB · PHP · MySQL",
      side:[["Nexora","freelance · 2026"],["X File Pharma","freelance · 2026"]] },
    { kind:"own", years:"alongside", role:"Outside work", org:"Own products and builds",
      own:[["Linqueo","NFC digital profile-card product"],["ADSBLCK","ad, tracker and scam blocker for Android and Chrome"],
           ["Logo Modernism study","69 classic marks redrawn as animated constructions"],["Local Dev Hub","one-click local PHP and MariaDB environment for Windows"],
           ["Studio Explorer","file explorer with previews for design, 3D and database files"],["Centra Mail","desktop HTML mail client"],
           ["SnapReel","screen capture, recording and editing suite"],["zainexhibitions.com","bilingual company website"]] }
   ]}
];

window.ME = {
  name:"Ali Mahmoud Youssef",
  title:"Senior Product Designer & Art Director",
  fields:"UX/UI, internal tools and enterprise UX, brand, Arabic & RTL",
  /* first screen: where I work now and before, and what I am open to */
  now:"Now at Cycle Middle East. Before: Takamol Advanced, Damora & iBuild.",
  /* logo strip under the first screen: [name, file in media/logos, width / height] */
  logos:[{label:"Companies I have worked with",logos:[["Cycle Middle East","cycle.svg",3.26],["Takamol Advanced Company","takamol.svg",3.93],["Damora Developments","damora.svg",2.58],["iBuild Developments","ibuild.png",1.23],["Zawaya Real Estate","zawaya.svg",3.65],["Centro Real Estate","centro.svg",1.99],["Zain Exhibitions","zain.svg",1.45],["Optimus Institute","optimus-institute.svg",0.77]]},
    {label:"Brands I have built",logos:[["Nexora","nexora.svg",3.17],["Velvet","velvet.svg",2.3],["Domeska","domeska.svg",1.34],["Tascai","tascai.svg",1.54],["Elephant House","elephant-house.svg",0.82],["Softs","softs.svg",2.75],["Anas Stones","anas-stones.svg",0.72],["Mikel Design","mikel-design.svg",4.43],["GreenVet","greenvet.svg",1.02],["Adams Contracting","adams.svg",0.52],["Reina","reina.svg",2.81],["Ajira Real Estate","ajira.svg",2.48],["أحمد محفوظ","ahmed-mahfouz.svg",2.31],["Brand Home","brand-home.svg",1.16],["Aurelia","aurelia.svg",2.35],["قصر السلطان","qasr-el-sultan.svg",1.63],["Ingenious","ingenious.svg",6.9],["Chiara","chiara.svg",2.87],["Laena","laena.svg",2.6],["PB","pb.svg",0.94],["Upping","upping.svg",1.47]]}],
  open:"Open to full-time roles and freelance projects",
  where:"Remote, or hybrid in Cairo · Cairo time, GMT+2",
  /* projects shown on the home page, in this order (ids from projects.js; ones not published are skipped) */
  featured:["hos","realforsa","realin","cycle","damora","nexora"],
  place:"New Maadi, Cairo, Egypt",
  email:"ali.mahmoud.y@outlook.com",
  phone:"+20 111 8723 111",
  cv:"cv/Ali-Mahmoud-Youssef_CV.pdf",
  photo:"hero/standing-crop.webp",   /* About picture: hero/standing.png (your cut-out) cropped to the figure */
  links:[["Behance","https://behance.net/alimahmoudy"],["LinkedIn","https://linkedin.com/in/alimahy"],["Vimeo","https://vimeo.com/alimahy"],["GitHub","https://github.com/alimahy"]],
  profile:"Senior product and brand designer, designing since 2018 and writing code since 2014, with a Computer Science degree behind it. I also build what I design. At Cycle Middle East I designed and built two live bilingual platforms, an internal sales CRM with 20 users, and the back-office system for an international exhibition's sales, with 600+ leads and 15 contracts through it so far. Before that I owned brand guidelines and directed shoots as Art Director at Damora & iBuild, and led UI/UX and the design system for two Saudi real-estate platforms at Takamol Advanced. Arabic is native, so right-to-left is design work, not a flip.",
  strengths:[
    ["UX, UI & Arabic / RTL","User research, prototyping, usability testing, product screens in Arabic and English, right-to-left adaptation, Arabic typography"],
    ["Design systems","Component libraries, design tokens, documentation, multi-product consistency"],
    ["Web & app development","JavaScript, Node.js, Next.js, PHP, SQL. Shipped production websites, an exhibition sales platform, and desktop and Android apps"],
    ["Brand & visual","Brand identity systems, brand guidelines, art direction, presentations, motion graphics"],
    ["AI & automation","Prompting, agent and workflow design, automation of design and delivery processes"],
    ["Internal tools & enterprise UX","Sales CRMs, back offices, role-based portals and admin systems, designed and built for the teams that use them"]
  ],
  tools:[
    ["Product & UI","Figma, Adobe XD, Sketch"],
    ["Web & code","HTML, CSS, JavaScript, TypeScript, Node.js, Express, Next.js, PHP, MySQL/MariaDB, PostgreSQL, Python, Electron, C#/.NET, Kotlin"],
    ["Visual & motion","Photoshop, Illustrator, InDesign, After Effects, Premiere Pro, Cinema 4D"]
  ],
  education:"B.Sc. in Computer Science, Akhbar El Youm Academy, 2013 – 2017",
  languages:"Arabic, native · English, professional working proficiency"
};
