/*
  The one place to edit words, links, work and contact settings.
  Components only lay this out. `*italic*` marks the phrase set in Lora Italic.
*/
import asha from '@/assets/websites/asha.jpg';
import hostiggo from '@/assets/websites/hostiggo.jpg';
import prabhavee from '@/assets/websites/prabhavee.jpg';
import glamglint from '@/assets/reels/glamglint.jpg';
import vintage from '@/assets/reels/khaas-bagh-vintage.jpg';
import sherwanis from '@/assets/reels/clothing-culture.jpg';
import dusk from '@/assets/reels/khaas-bagh-dusk.jpg';
import cvb from '@/assets/reels/cvb-shoot.jpg';
import ashaLogo from '@/assets/clients/asha.jpg';
import hostiggoLogo from '@/assets/clients/hostiggo.jpg';
import prabhaveeLogo from '@/assets/clients/prabhavee.png';
import noddaLogo from '@/assets/clients/nodda-paws.png';
import hostiggoChart from '@/assets/results/hostiggo.png';
import ashaChart from '@/assets/results/asha.png';
import megaphone from '@/assets/studio/megaphone.jpg';
import knight from '@/assets/studio/knight.jpg';
import cursor from '@/assets/studio/cursor.jpg';

export const site = {
  name: 'HyprLabs',
  descriptor: 'Marketing · Strategy · Tech',
  title: 'HyprLabs · Marketing, strategy and tech in one team',
  description:
    'HyprLabs plans campaigns, shoots Reels, builds websites and stores, and connects the tools that get every enquiry to the right person.',
  locale: 'en_IN',
  nav: [
    { label: 'Services', href: '/#services' },
    { label: 'Work', href: '/#work' },
    { label: 'Results', href: '/#results' },
    { label: 'Process', href: '/#process' },
  ],
  talk: { label: 'Let’s talk', href: '/#contact' },
};

export const opening = {
  tagline: 'Brand, marketing and tech. *Finally in the same room.*',
  primary: { label: 'See our work', href: '#work' },
};

export const disciplines = {
  heading: 'One team for *everything online*',
  cards: [
    {
      scene: 'megaphone',
      still: megaphone,
      name: 'Marketing',
      copy: 'We plan campaigns, shoot Reels and manage your social channels.',
      link: { label: 'Watch selected Reels', href: '#work' },
    },
    {
      scene: 'knight',
      still: knight,
      name: 'Strategy',
      copy: 'We map the steps from a customer’s first impression to an enquiry or sale.',
      link: { label: 'See how we plan', href: '#brand-social' },
    },
    {
      scene: 'cursor',
      still: cursor,
      name: 'Tech',
      copy: 'We build websites, stores and apps, then connect them to the tools your team uses.',
      link: { label: 'Visit sites we’ve built', href: '#websites' },
    },
  ],
} as const;

export const reels = {
  heading: 'Selected *Reels*',
  moreLabel: 'More on Instagram',
  action: 'Watch Reel',
  // The first Reel is the featured phone: centre on desktop, first on mobile.
  phones: [
    {
      name: 'Khaas Bagh',
      handle: 'khaasbaghjodhpur',
      title: 'Vintage cars in Jodhpur',
      image: vintage,
      alt: 'A model poses beside a vintage car at Khaas Bagh in Jodhpur.',
      url: 'https://www.instagram.com/reel/Df4C6echFHm/',
      place: 'centre',
    },
    {
      name: 'Glamglint',
      handle: 'glamglint',
      title: 'The Flurry Mini Tote',
      image: glamglint,
      alt: 'Glamglint’s Flurry Mini Tote in Mulled Wine, held up to the camera.',
      url: 'https://www.instagram.com/reel/DhdMEXHoufy/',
      place: 'left',
    },
    {
      name: 'Clothing Culture by Soni',
      handle: 'clothingculturebysoni',
      title: 'Wedding sherwanis',
      image: sherwanis,
      alt: 'Embroidered wedding sherwanis at Clothing Culture by Soni.',
      url: 'https://www.instagram.com/reel/Dg0E3j2zbgM/',
      place: 'right',
    },
  ],
  more: [
    {
      name: 'Khaas Bagh',
      title: 'Jodhpur at dusk',
      image: dusk,
      alt: 'The illuminated facade of Khaas Bagh in Jodhpur at dusk.',
      url: 'https://www.instagram.com/reel/DgXAr84BkYt/',
    },
    {
      name: 'CVB Cosmetics',
      title: 'On set with HK Marketing Solutions',
      image: cvb,
      alt: 'A photographer at work on HK Marketing Solutions’ shoot for CVB Cosmetics.',
      url: 'https://www.instagram.com/reel/DgPi_0YgQD9/',
    },
  ],
};

export const websites = {
  heading: 'Websites *we’ve built*',
  note: 'Select a screen to visit the site.',
  items: [
    {
      device: 'tablet',
      name: 'ASHA Women’s Health Clinic',
      purpose: 'Explore services and request a consultation.',
      url: 'https://www.drnitikagrover.in',
      image: asha,
      alt: 'Homepage of Dr. Nitika Grover, ASHA Women’s Health Clinic.',
    },
    {
      device: 'laptop',
      name: 'Hostiggo',
      purpose: 'Compare homestays and check availability.',
      url: 'https://www.hostiggo.com',
      image: hostiggo,
      alt: 'Hostiggo homepage with a homestay search.',
    },
    {
      device: 'tablet',
      name: 'P/ PRABHAVEE',
      purpose: 'Find advisory services and workshops.',
      url: 'https://www.prabhaveepfsi.org',
      image: prabhavee,
      alt: 'P/ PRABHAVEE homepage featuring its annual programme.',
    },
  ],
} as const;

export const social = {
  heading: 'Brand strategy *& social media*',
  copy: 'We read the questions customers already ask you in DMs and reviews, then plan a month of posts that answer them in your brand’s voice.',
  exampleLabel: 'How one question becomes a plan',
  question: { from: 'In your DMs', text: '“Will a laptop fit in this bag?”' },
  answers: [
    { name: 'A product demo', text: 'We shoot a Reel that packs the bag, laptop included.' },
    { name: 'A carousel', text: 'Sizes, colours and care, one answer per slide.' },
    { name: 'A follow-up plan', text: 'We reply to comments and pass sales enquiries to your team.' },
  ],
};

export const web = {
  heading: 'Websites *& online stores*',
  copy: 'We design and build sites where customers can compare services, book an appointment or pay for an order on their phone. If you already have a site, we redesign what isn’t working and keep what is.',
  lists: [
    { name: 'Before launch', text: 'Design, development, redesigns, bookings and payments.' },
    { name: 'After launch', text: 'Domains, hosting, product updates, and regular tests of your forms and checkout.' },
  ],
};

export const automation = {
  heading: 'Custom apps *& automation*',
  copy: 'We connect the tools your team already uses and build what’s missing. Try it: pick what a visitor asks for and follow the enquiry.',
  exampleLabel: 'Example only. Nothing is sent.',
  legend: 'A visitor wants to',
  options: [
    {
      id: 'appointment',
      label: 'Book an appointment',
      steps: [
        { place: 'Your website', title: 'Appointment form', text: 'Thursday, 11:30 am' },
        { place: 'API to dashboard', title: 'New booking', text: 'Slot held, source: Instagram' },
        { place: 'WhatsApp', title: 'Confirmation', text: 'You’re booked for Thursday at 11:30 am. Reply here to change it.' },
        { place: 'Team task', title: 'Call to confirm', text: 'Front desk, due today' },
      ],
    },
    {
      id: 'quote',
      label: 'Request a quote',
      steps: [
        { place: 'Your website', title: 'Quote form', text: '40 gift boxes, delivered in March' },
        { place: 'API to dashboard', title: 'New enquiry', text: 'Tagged: bulk order, source: Google' },
        { place: 'WhatsApp', title: 'Confirmation', text: 'Thanks, we have your request. Your quote is on its way.' },
        { place: 'Team task', title: 'Prepare the quote', text: 'Sales, due tomorrow' },
      ],
    },
  ],
  offers: [
    { name: 'Web and mobile apps', text: 'Customers can track an order while your staff update it in the same system.' },
    { name: 'Internal tools', text: 'We replace the shared spreadsheet with one place to assign and finish work.' },
    { name: 'Reporting', text: 'See which campaigns bring in enquiries, and how many become sales.' },
  ],
};

export const clients = {
  heading: 'Brands we’ve *worked with*',
  // `size` balances the logos by eye: the share of the card's width each one fills.
  items: [
    { name: 'Hostiggo', url: 'https://www.hostiggo.com', logo: hostiggoLogo, size: 60, round: false },
    { name: 'ASHA Women’s Health Clinic', url: 'https://www.drnitikagrover.in', logo: ashaLogo, size: 76, round: false },
    { name: 'P/ PRABHAVEE', url: 'https://www.prabhaveepfsi.org', logo: prabhaveeLogo, size: 58, round: false },
    { name: 'Nodda Paws', url: 'https://www.instagram.com/noddapaws/?hl=en', logo: noddaLogo, size: 39, round: true },
  ],
};

export const results = {
  heading: '251 clicks from *Google Search*',
  summary: 'About 8,460 impressions across two sites.',
  source: 'Google Search Console',
  period: '3-month view as of 27 December 2026',
  sites: [
    {
      name: 'Hostiggo',
      metrics: [
        { name: 'Clicks', value: '129' },
        { name: 'Impressions', value: '5.49K' },
        { name: 'Click-through rate', value: '2.4%' },
        { name: 'Average position', value: '14.9' },
      ],
      chart: hostiggoChart,
      reading: 'Impressions rise from near zero to over 100 a day near the end of the period. Clicks range from zero to seven a day.',
    },
    {
      name: 'ASHA Women’s Health Clinic',
      metrics: [
        { name: 'Clicks', value: '122' },
        { name: 'Impressions', value: '2.97K' },
        { name: 'Click-through rate', value: '4.1%' },
        { name: 'Average position', value: '6.8' },
      ],
      chart: ashaChart,
      reading: 'Impressions reach 75 on two days near the end of the period. Clicks range from zero to seven a day.',
    },
  ],
};

export const process = {
  heading: 'From brief *to launch*',
  steps: [
    { name: 'Set the brief', text: 'You get one page with your audience, budget, launch date and the results we’ll track.' },
    { name: 'Review the work together', text: 'You see the campaign and the landing page side by side, and test every step from click to enquiry.' },
    { name: 'Check the results', text: 'You see which posts and pages brought in enquiries, and what we plan to change next.' },
  ],
};

export const contact = {
  heading: 'Let’s *talk*',
  copy: 'Tell us what you want to grow or simplify. We’ll recommend where to start and how long it could take.',
  /*
    Where the form is sent. Leave empty until a form service is chosen: the form then offers "Copy project brief"
    and says plainly that nothing is sent. Set it here, or as PUBLIC_CONTACT_ENDPOINT in the environment. See README.
  */
  endpoint: '',
  services: ['Brand strategy & social media', 'Websites & online stores', 'Custom apps & automation', 'Not sure yet'],
};
