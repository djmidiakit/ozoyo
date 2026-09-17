import { useEffect, useRef, useState, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ArrowDown, ArrowUpRight, ChevronLeft, ChevronRight, Download, Instagram, Menu, Music2, Play, X, Youtube } from 'lucide-react';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';

const queryClient = new QueryClient();
const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');
const mediaKitPath = `${basePath}/media-kit`;

const images = [
  { src: '/images/gallery-ozoyo-01.webp', alt: 'OZOYO tocando para o público sob uma luz verde', label: '01 / AFTER HOURS' },
  { src: '/images/gallery-ozoyo-02.webp', alt: 'OZOYO conduzindo a pista com os fones', label: '02 / THE ROOM' },
  { src: '/images/gallery-ozoyo-03.webp', alt: 'Retrato de OZOYO durante a apresentação', label: '03 / CONNECTION' },
  { src: '/images/gallery-ozoyo-04.webp', alt: 'OZOYO no comando da cabine entre luzes verdes', label: '04 / MOVEMENT' },
  { src: '/images/gallery-ozoyo-05.webp', alt: 'OZOYO diante do público com os braços levantados', label: '05 / FREQUENCY' },
];

type MediaAsset = {
  src: string;
  downloadSrc?: string;
  alt: string;
  title: string;
  meta: string;
  fileName: string;
  logo?: boolean;
};

const studioPhotos: MediaAsset[] = [
  { src: '/images/ozoyo-studio-6219.webp', downloadSrc: '/images/ozoyo-studio-6219.jpg', alt: 'Retrato de estúdio de OZOYO com óculos escuros', title: 'Estúdio 01', meta: 'FOTO / JPG', fileName: 'ozoyo-studio-01.jpg' },
  { src: '/images/ozoyo-studio-6207.webp', downloadSrc: '/images/ozoyo-studio-6207.jpg', alt: 'OZOYO de jaqueta e óculos escuros em estúdio', title: 'Estúdio 02', meta: 'FOTO / JPG', fileName: 'ozoyo-studio-02.jpg' },
  { src: '/images/ozoyo-studio-6127.webp', downloadSrc: '/images/ozoyo-studio-6127.jpg', alt: 'OZOYO de costas com camiseta roxa em estúdio', title: 'Estúdio 03', meta: 'FOTO / JPG', fileName: 'ozoyo-studio-03.jpg' },
  { src: '/images/ozoyo-studio-6125.webp', downloadSrc: '/images/ozoyo-studio-6125.jpg', alt: 'OZOYO de perfil com camiseta roxa em estúdio', title: 'Estúdio 04', meta: 'FOTO / JPG', fileName: 'ozoyo-studio-04.jpg' },
  { src: '/images/ozoyo-studio-6100.webp', downloadSrc: '/images/ozoyo-studio-6100.jpg', alt: 'Retrato frontal de OZOYO com camiseta roxa', title: 'Estúdio 05', meta: 'FOTO / JPG', fileName: 'ozoyo-studio-05.jpg' },
  { src: '/images/ozoyo-studio-6082.webp', downloadSrc: '/images/ozoyo-studio-6082.jpg', alt: 'Retrato oficial de OZOYO em estúdio', title: 'Estúdio 06', meta: 'FOTO / JPG', fileName: 'ozoyo-studio-06.jpg' },
  { src: '/images/ozoyo-studio-6078.webp', downloadSrc: '/images/ozoyo-studio-6078.jpg', alt: 'Retrato editorial de OZOYO em estúdio', title: 'Estúdio 07', meta: 'FOTO / JPG', fileName: 'ozoyo-studio-07.jpg' },
  { src: '/images/ozoyo-studio-6065.webp', downloadSrc: '/images/ozoyo-studio-6065.jpg', alt: 'OZOYO posando para retrato oficial', title: 'Estúdio 08', meta: 'FOTO / JPG', fileName: 'ozoyo-studio-08.jpg' },
  { src: '/images/ozoyo-studio-6062.webp', downloadSrc: '/images/ozoyo-studio-6062.jpg', alt: 'Retrato de divulgação de OZOYO', title: 'Estúdio 09', meta: 'FOTO / JPG', fileName: 'ozoyo-studio-09.jpg' },
  { src: '/images/ozoyo-studio-6059.webp', downloadSrc: '/images/ozoyo-studio-6059.jpg', alt: 'Retrato de estúdio para divulgação de OZOYO', title: 'Estúdio 10', meta: 'FOTO / JPG', fileName: 'ozoyo-studio-10.jpg' },
];

const promoVideos = [
  {
    previewSrc: '/videos/ozoyo-after-preview.mp4',
    downloadSrc: '/videos/ozoyo-after-download.mp4',
    posterSrc: '/videos/ozoyo-after-poster.jpg',
    title: 'OZOYO After',
    meta: 'VÍDEO VERTICAL / MP4 / 00:41',
    fileName: 'ozoyo-after-divulgacao.mp4',
  },
];

const mediaAssets: MediaAsset[] = [
  { src: '/images/logo-ozoyo.png', alt: 'Logo oficial OZOYO', title: 'Logo oficial', meta: 'LOGO / PNG', fileName: 'ozoyo-logo-oficial.png', logo: true },
  { src: '/images/ozoyo-simbolo-preto.png', alt: 'Símbolo do olho OZOYO em preto', title: 'Símbolo preto', meta: 'SÍMBOLO / PNG', fileName: 'ozoyo-simbolo-preto.png', logo: true },
  { src: '/images/ozoyo-simbolo-claro.png', alt: 'Símbolo do olho OZOYO em versão clara', title: 'Símbolo claro', meta: 'SÍMBOLO / PNG', fileName: 'ozoyo-simbolo-claro.png', logo: true },
  { src: '/images/ozoyo-logo-branco-texturizado.png', alt: 'Logo OZOYO branco com acabamento texturizado', title: 'Logo branco texturizado', meta: 'LOGO / PNG', fileName: 'ozoyo-logo-branco-texturizado.png', logo: true },
  ...studioPhotos,
];

const logoAssets = mediaAssets.filter((asset) => asset.logo);
const photoAssets = mediaAssets.filter((asset) => !asset.logo);

const navItems = [
  { id: 'sobre', label: 'Sobre' },
  { id: 'som', label: 'Som' },
  { id: 'galeria', label: 'Galeria' },
];

function AppLink({
  href,
  children,
  className = '',
  testId,
  external = false,
  ariaLabel,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  testId: string;
  external?: boolean;
  ariaLabel?: string;
}) {
  return (
    <a
      href={href}
      className={className}
      data-testid={testId}
      aria-label={ariaLabel}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
    >
      {children}
    </a>
  );
}

function Header({ menuOpen, setMenuOpen }: { menuOpen: boolean; setMenuOpen: (open: boolean) => void }) {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    if (!document.getElementById(id)) {
      window.location.href = `${basePath || ''}/#${id}`;
    }
    setMenuOpen(false);
  };

  return (
    <header className="absolute left-0 right-0 top-0 z-30 border-b border-[#14051f]/20 bg-[#f7f1fb]/90 backdrop-blur-sm">
      <div className="container-wide flex h-[72px] items-center justify-between">
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="group flex items-center"
          aria-label="Voltar ao início"
          data-testid="button-back-to-top"
        >
          <img src="/images/ozoyo-simbolo-preto.png" alt="Símbolo OZOYO" className="h-11 w-11 object-contain" />
        </button>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Navegação principal">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollTo(item.id)}
              className="mono-label text-[#89788f] transition-colors hover:text-[#14051f]"
              data-testid={`button-nav-${item.id}`}
            >
              {item.label}
            </button>
          ))}
          <AppLink
            href={mediaKitPath}
            className="mono-label text-[#89788f] transition-colors hover:text-[#14051f]"
            testId="link-header-media-kit"
          >
            Media kit <ArrowUpRight className="ml-1 inline-block h-3 w-3" />
          </AppLink>
          <button
            type="button"
            onClick={() => scrollTo('contato')}
            className="mono-label border border-[#14051f] px-4 py-2 text-[#14051f] transition-colors hover:bg-[#14051f] hover:text-[#f7f1fb]"
            data-testid="button-header-contato"
          >
            Contato <ArrowUpRight className="ml-1 inline-block h-3 w-3" />
          </button>
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex h-10 w-10 items-center justify-center border border-[#14051f] md:hidden"
          aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={menuOpen}
          data-testid="button-mobile-menu"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {menuOpen && (
        <div className="border-y border-[#14051f]/15 bg-[#f7f1fb] px-8 py-8 md:hidden">
          <nav className="flex flex-col gap-5" aria-label="Navegação móvel">
            {navItems.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollTo(item.id)}
                className="display flex items-center justify-between text-left text-3xl font-medium"
                data-testid={`button-mobile-nav-${item.id}`}
              >
                <span>0{index + 1} / {item.label}</span>
                <ArrowDown className="h-6 w-6 -rotate-45" />
              </button>
            ))}
            <AppLink href={mediaKitPath} className="display flex items-center justify-between text-3xl font-medium" testId="link-mobile-media-kit">
              <span>04 / Media kit</span><ArrowUpRight className="h-6 w-6" />
            </AppLink>
            <button
              type="button"
              onClick={() => scrollTo('contato')}
              className="display flex items-center justify-between text-left text-3xl font-medium"
              data-testid="button-mobile-contato"
            >
              <span>05 / Contato</span><ArrowUpRight className="h-6 w-6" />
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}

function Hero() {
  return (
    <section className="relative min-h-[720px] overflow-hidden bg-[#14051f] pt-[72px] text-[#f7f1fb] lg:min-h-screen" data-testid="section-hero">
      <img
        src="/images/hero-ozoyo.png"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover object-[58%_center] lg:object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#14051f]/95 via-[#14051f]/65 to-[#14051f]/25" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#14051f]/70 via-transparent to-[#14051f]/20" />

      <div className="container-wide relative z-10 flex min-h-[648px] flex-col justify-center lg:min-h-[calc(100svh-72px)]">
        <div className="relative flex max-w-[720px] flex-col justify-center pb-16 pt-16 lg:-translate-y-8 lg:pb-24 lg:pl-[4%]">
          <div className="reveal reveal-delay-1 flex w-full flex-col items-start">
            <h1 className="display w-full whitespace-nowrap text-center text-[clamp(5.8rem,20vw,9.5rem)] font-semibold leading-[.82] tracking-[-.105em] text-[#f7f1fb] lg:w-auto lg:self-start lg:text-left lg:text-[clamp(4.8rem,10.5vw,9.5rem)]">
              OZOYO
            </h1>
            <p className="mono-label mt-8 text-[1.15rem] font-bold tracking-[.12em] text-[#c870dc]">INDIE DANCE &amp; TECH HOUSE</p>
          </div>
          <div className="reveal reveal-delay-2 mt-5 flex max-w-[380px] items-end justify-between gap-6">
            <p className="max-w-[290px] text-[1.05rem] leading-7 text-[#d8cddd]">
              Um projeto construído entre groove, movimento e personalidade.
            </p>
          </div>
          <div className="mt-12 max-w-[280px] border-t border-[#f7f1fb]/35 pt-4 lg:mt-16">
            <span className="mono-label text-[#d8cddd]">SÃO JOSÉ DOS CAMPOS · BRASIL</span>
          </div>
        </div>
      </div>
      <div className="container-wide absolute bottom-0 left-0 right-0 z-10 flex items-center justify-between border-t border-[#f7f1fb]/20 py-4">
        <span className="mono-label text-[#d8cddd]">A música começa aqui</span>
      </div>
    </section>
  );
}

function MediaKitSection() {
  return (
    <section className="bg-[#eee6f4] py-20 md:py-28" data-testid="section-media-kit-teaser">
      <div className="container-wide">
        <div className="grid gap-10 border-y border-[#14051f]/20 py-8 md:grid-cols-[.3fr_1fr_auto] md:items-end md:gap-12 md:py-10">
          <span className="mono-label text-[#89788f]">MATERIAIS / OZOYO</span>
          <div>
            <h2 className="display text-[clamp(3.2rem,7vw,7rem)] font-medium lowercase leading-[.82] tracking-[-.08em]">Media kit<span className="text-[#c870dc]">.</span></h2>
            <p className="mt-7 max-w-[480px] text-sm leading-6 text-[#89788f]">Acesse os retratos, imagens da galeria e o logo oficial do OZOYO para divulgação.</p>
          </div>
          <AppLink
            href={mediaKitPath}
            className="group flex w-fit items-center gap-4 border-b border-[#14051f] pb-3 text-[#14051f] transition-colors hover:text-[#c870dc]"
            testId="link-media-kit-section"
            ariaLabel="Acessar materiais do media kit"
          >
            <span className="mono-label">ACESSAR DOWNLOADS</span>
            <ArrowUpRight className="h-5 w-5 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
          </AppLink>
        </div>
      </div>
    </section>
  );
}

function Intro() {
  return (
    <section id="sobre" className="bg-[#14051f] py-24 text-[#f7f1fb] md:py-36" data-testid="section-about-intro">
      <div className="container-wide">
        <div className="mb-20 flex items-center justify-between border-b border-[#f7f1fb]/20 pb-4">
          <span className="mono-label text-[#c870dc]">02 / SOBRE</span>
          <span className="mono-label text-[#89788f]">THE PROJECT</span>
        </div>
        <div className="grid gap-14 lg:grid-cols-[.3fr_1fr]">
          <div className="mono-label text-[#89788f]">UMA HISTÓRIA<br />EM MOVIMENTO</div>
          <div>
            <h2 className="display max-w-[1000px] text-[clamp(2.8rem,6vw,6.7rem)] font-medium lowercase leading-[.92] tracking-[-.075em]">
              O que precisou esperar,<br /><span className="text-[#c870dc]">agora está em movimento.</span>
            </h2>
            <div className="mt-14 grid max-w-[940px] gap-x-10 gap-y-12 text-sm leading-7 text-[#c7b8cf] md:grid-cols-2">
              <div className="space-y-7">
                <p>OZOYO é o projeto artístico do joseense Felipe, construído a partir de uma relação com a música que começou muito antes dos primeiros palcos.</p>
                <p>Ainda jovem, enquanto passava horas explorando o Virtual DJ, Felipe já queria entender como as faixas eram construídas, experimentar transições e descobrir como diferentes sons podiam mudar a sensação de um momento.</p>
                <p>Naquela época, ser DJ ainda era uma possibilidade distante. A vida levou Felipe por outros caminhos: tornou-se pai muito cedo e, diante das novas responsabilidades, a música precisou esperar.</p>
              </div>
              <div className="space-y-7">
                <p>O interesse, porém, nunca desapareceu. Anos depois, aquela inquietação voltou como a necessidade de descobrir o que aconteceria se finalmente desse espaço para aquilo que sempre fez parte dele.</p>
                <p>É desse reencontro que nasce OZOYO. O nome já fazia parte de sua história: era um apelido dos tempos de escola, resgatado naturalmente para batizar uma nova fase — carregando memória, identidade e uma ligação direta com quem Felipe sempre foi.</p>
                <p>Hoje, o projeto pesquisa principalmente o Indie Dance e o Tech House, dois universos guiados por <span className="text-[#c870dc]">groove, movimento e personalidade</span>.</p>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-14 grid gap-8 border-t border-[#f7f1fb]/20 pt-8 lg:grid-cols-[.3fr_1fr] lg:gap-14">
          <span className="mono-label text-[#89788f]">A IDENTIDADE<br />NA PISTA</span>
          <div className="max-w-[940px] space-y-7 text-sm leading-7 text-[#c7b8cf]">
            <p>A seleção não parte apenas de gênero ou tendência. OZOYO procura músicas capazes de provocar alguma coisa — um baixo que muda o corpo, um elemento inesperado, uma atmosfera que cria tensão ou aquele detalhe que faz uma faixa permanecer na memória depois da pista.</p>
            <p>Nos decks, essa pesquisa ganha forma. Seus sets alternam intensidade e espaço sem perder o fio da pista. Existe técnica, mas também existe instinto: entender quando conduzir, quando surpreender e quando deixar a música fazer o trabalho.</p>
          </div>
        </div>
        <blockquote className="mt-14 grid gap-8 lg:grid-cols-[.3fr_1fr] lg:gap-14">
          <div className="border-l-2 border-[#c870dc] pl-6 md:pl-8 lg:col-start-2">
            <p className="display text-[clamp(1.8rem,3.5vw,3.5rem)] leading-[.95] tracking-[-.06em]">
              O que antes era curiosidade virou escolha.<br />
              <span className="text-[#c870dc]">O que precisou esperar, agora está em movimento.</span>
            </p>
          </div>
        </blockquote>
      </div>
    </section>
  );
}

function Marquee() {
  return (
    <div className="overflow-hidden border-b border-[#14051f]/10 bg-[#c870dc] py-5" aria-label="OZOYO DJ producer">
      <div className="marquee-track flex w-max items-center">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex items-center">
            <span className="display px-8 text-3xl font-medium tracking-[-.05em] md:text-5xl">OZOYO / DJ & PRODUCER</span>
            <span className="px-4 text-xl" aria-hidden="true">+</span>
            <span className="display px-8 text-3xl font-medium tracking-[-.05em] md:text-5xl">SÃO JOSÉ DOS CAMPOS — SÃO PAULO</span>
            <span className="px-4 text-xl" aria-hidden="true">+</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Sound() {
  return (
    <section id="som" className="bg-[#eee6f4] py-24 md:py-32" data-testid="section-sound">
      <div className="container-wide">
        <div className="mb-14 flex items-end justify-between border-b border-[#14051f]/15 pb-4">
          <span className="mono-label">03 / SOM</span>
          <span className="mono-label text-[#89788f]">LISTEN / WATCH</span>
        </div>
        <div className="grid gap-14 lg:grid-cols-[.6fr_1.4fr]">
          <div>
            <h2 className="display max-w-[400px] text-6xl font-medium lowercase leading-[.88] tracking-[-.08em] md:text-8xl">A pista<br /><span className="text-[#c870dc]">é o estúdio.</span></h2>
            <p className="mt-9 max-w-[270px] text-sm leading-6 text-[#89788f]">Ouça meu último set.</p>
          </div>
          <div>
            <div className="mb-8">
              <div className="mb-5 flex items-center justify-between">
                <span className="mono-label text-[#89788f]">VIDEO / LIVE SESSION</span>
                <span className="mono-label text-[#c870dc]">OZOYO</span>
              </div>
              <div className="aspect-video overflow-hidden bg-[#14051f]">
                <iframe
                  src="https://www.youtube-nocookie.com/embed/Xt72XhG9Gt0"
                  title="OZOYO — vídeo no YouTube"
                  className="h-full w-full"
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                  data-testid="iframe-youtube-featured"
                />
              </div>
            </div>
            <div className="divide-y divide-[#14051f]/15 border-y border-[#14051f]/15">
            <AppLink
              href="https://soundcloud.com/ozoyo-music"
              external
              className="group flex items-center justify-between py-7 transition-colors hover:bg-[#f7f1fb]"
              testId="link-soundcloud"
            >
              <span className="flex items-center gap-5"><Music2 className="h-5 w-5" /><span><span className="mono-label mb-2 block text-[#89788f]">MIX / 01</span><span className="display text-3xl">SoundCloud</span></span></span>
              <ArrowUpRight className="h-5 w-5 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
            </AppLink>
            <AppLink
              href="https://www.youtube.com/@OzoyoMusic"
              external
              className="group flex items-center justify-between py-7 transition-colors hover:bg-[#f7f1fb]"
              testId="link-youtube"
            >
              <span className="flex items-center gap-5"><Play className="h-5 w-5" /><span><span className="mono-label mb-2 block text-[#89788f]">VIDEO / 01</span><span className="display text-3xl">YouTube</span></span></span>
              <ArrowUpRight className="h-5 w-5 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
            </AppLink>
            <AppLink
              href="https://www.instagram.com/ozoyomusic/"
              external
              className="group flex items-center justify-between py-7 transition-colors hover:bg-[#f7f1fb]"
              testId="link-instagram"
            >
              <span className="flex items-center gap-5"><Instagram className="h-5 w-5" /><span><span className="mono-label mb-2 block text-[#89788f]">DAILY / @OZOYOMUSIC</span><span className="display text-3xl">Instagram</span></span></span>
              <ArrowUpRight className="h-5 w-5 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
            </AppLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ArtistNote() {
  return (
    <section className="bg-[#f7f1fb] py-24 md:py-36" data-testid="section-artist-note">
      <div className="container-wide grid gap-12 lg:grid-cols-[.9fr_1.1fr] lg:items-center">
        <div className="relative mx-auto w-full max-w-[520px]">
          <div className="absolute -bottom-4 -left-4 h-24 w-24 border-b border-l border-[#c870dc]" />
          <img src="/images/about-ozoyo.webp" alt="Retrato de OZOYO durante uma apresentação" className="relative aspect-[.78] w-full object-cover" data-testid="img-about-portrait" />
          <span className="mono-label absolute bottom-4 right-4 text-[#f7f1fb]">PORTRAIT / 02</span>
        </div>
        <div className="lg:pl-14">
            <span className="mono-label text-[#c870dc]">A PESQUISA CONTINUA</span>
          <h2 className="display mt-7 max-w-[650px] text-[clamp(2.9rem,6vw,6.1rem)] font-medium lowercase leading-[.9] tracking-[-.08em]">Não é só sobre tocar.<br /><span className="text-[#89788f]">É sobre criar espaço.</span></h2>
            <p className="mt-10 max-w-[500px] text-base leading-7 text-[#89788f]">Nos decks, Felipe lê o momento e alterna intensidade e espaço sem perder o fio da pista. Existe técnica, mas também existe instinto: conduzir, surpreender e deixar a música fazer o trabalho.</p>
          <div className="mt-12 border-t border-[#14051f]/15 pt-5">
            <span className="mono-label text-[#89788f]">BASEADO EM SÃO JOSÉ DOS CAMPOS / BRASIL</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Gallery({ onOpen }: { onOpen: (index: number) => void }) {
  return (
    <section id="galeria" className="bg-[#14051f] py-24 text-[#f7f1fb] md:py-32" data-testid="section-gallery">
      <div className="container-wide">
        <div className="mb-12 flex items-end justify-between border-b border-[#f7f1fb]/20 pb-4">
          <span className="mono-label text-[#c870dc]">04 / GALERIA</span>
          <span className="mono-label text-[#89788f]">MOMENTS IN MOTION</span>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-12 md:gap-5">
          <button type="button" onClick={() => onOpen(0)} className="gallery-button group relative col-span-2 aspect-[1.55] overflow-hidden text-left md:col-span-7 md:row-span-2 md:aspect-auto" data-testid="button-gallery-0">
            <img src={images[0].src} alt={images[0].alt} className="h-full w-full object-cover" />
            <span className="mono-label absolute bottom-4 left-4 opacity-0 transition-opacity group-hover:opacity-100">{images[0].label}</span>
          </button>
          {images.slice(1).map((image, index) => (
            <button
              type="button"
              key={image.src}
              onClick={() => onOpen(index + 1)}
              className={`gallery-button group relative col-span-1 aspect-[.78] overflow-hidden text-left ${index === 2 ? 'md:col-span-7 md:row-start-3 md:aspect-[1.4]' : 'md:col-span-5 md:row-start-auto'}`}
              data-testid={`button-gallery-${index + 1}`}
            >
              <img src={image.src} alt={image.alt} className="h-full w-full object-cover" />
              <span className="mono-label absolute bottom-3 left-3 opacity-0 transition-opacity group-hover:opacity-100">{image.label}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function Booking() {
  return (
    <section id="contato" className="pink-block py-24 md:py-36" data-testid="section-booking">
      <div className="container-wide">
        <div className="mb-16 flex items-center justify-between border-b border-[#14051f]/20 pb-4">
          <span className="mono-label">05 / BOOKING</span>
          <span className="mono-label">LET'S MAKE IT LOUD</span>
        </div>
        <div className="grid gap-14 lg:grid-cols-[1fr_.72fr] lg:items-end">
          <div>
            <h2 className="display max-w-[900px] text-[clamp(3.5rem,9vw,9rem)] font-medium lowercase leading-[.8] tracking-[-.1em]">Vamos fazer<br />acontecer<span className="text-[#f7f1fb]">.</span></h2>
            <p className="mt-12 max-w-[350px] text-sm leading-6 text-[#14051f]/70">Shows, festivais, clubs e experiências que pedem um som com identidade.</p>
          </div>
          <div className="lg:pb-1">
             <AppLink href="https://wa.me/5512981659485" external className="group flex items-center justify-between border-b border-[#14051f] pb-5 text-lg" testId="link-whatsapp-booking">
              <span>Fale com a produção</span><ArrowUpRight className="h-6 w-6 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
            </AppLink>
             <p className="mono-label mt-5 text-[#14051f]/60">WHATSAPP / +55 12 98165-9485</p>
             <AppLink href="mailto:Ozoyomusic@gmail.com" external className="group mt-10 flex items-center justify-between border-b border-[#14051f] pb-5 text-lg" testId="link-email-booking">
               <span>Ozoyomusic@gmail.com</span><ArrowUpRight className="h-6 w-6 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
             </AppLink>
             <p className="mono-label mt-5 text-[#14051f]/60">E-MAIL / OZOYOMUSIC@GMAIL.COM</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function DownloadCard({ asset, index, group }: { asset: MediaAsset; index: number; group: string }) {
  return (
    <article className="group border border-[#14051f]/20 bg-[#f7f1fb]" data-testid={`card-media-asset-${group}-${index}`}>
      <div className="relative aspect-[.82] overflow-hidden bg-[#e8ddf0]">
        <img
          src={asset.src}
          alt={asset.alt}
          className={asset.logo ? 'h-full w-full object-contain p-12 md:p-20' : 'h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]'}
        />
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-5">
          <div>
            <span className="mono-label text-[#89788f]">{asset.meta}</span>
            <h2 className="display mt-2 text-2xl font-medium lowercase tracking-[-.04em]">{asset.title}</h2>
          </div>
          <span className="mono-label text-[#c870dc]">{String(index + 1).padStart(2, '0')}</span>
        </div>
        <a
          href={asset.downloadSrc ?? asset.src}
          download={asset.fileName}
          className="mt-5 flex items-center justify-between border-t border-[#14051f]/20 pt-4 transition-colors hover:text-[#c870dc]"
          data-testid={`link-download-asset-${group}-${index}`}
        >
          <span className="mono-label">BAIXAR ARQUIVO</span>
          <Download className="h-4 w-4 transition-transform group-hover:translate-y-1" />
        </a>
      </div>
    </article>
  );
}

function MediaCarousel({
  assets,
  group,
  sectionNumber,
  title,
  description,
}: {
  assets: MediaAsset[];
  group: string;
  sectionNumber: string;
  title: string;
  description: string;
}) {
  const carouselRef = useRef<HTMLDivElement>(null);

  const scrollCarousel = (direction: number) => {
    const carousel = carouselRef.current;
    if (!carousel) return;
    const firstSlide = carousel.firstElementChild as HTMLElement | null;
    const slideWidth = firstSlide?.offsetWidth ?? carousel.clientWidth * 0.86;
    carousel.scrollBy({ left: direction * (slideWidth + 20), behavior: 'smooth' });
  };

  return (
    <section className="mt-16 border-t border-[#14051f]/20 pt-8 first:mt-12" data-testid={`media-carousel-${group}`}>
      <div className="mb-8 flex flex-col gap-6 border-b border-[#14051f]/20 pb-7 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="mono-label text-[#c870dc]">{sectionNumber} / DISPONÍVEL</span>
          <h2 className="display mt-4 text-[clamp(2.4rem,5vw,5rem)] font-medium lowercase leading-[.86] tracking-[-.07em]">{title}</h2>
          <p className="mt-5 max-w-[520px] text-sm leading-6 text-[#89788f]">{description}</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => scrollCarousel(-1)}
            disabled={assets.length < 2}
            className="flex h-10 w-10 items-center justify-center border border-[#14051f]/30 transition-colors hover:bg-[#14051f] hover:text-[#f7f1fb] disabled:cursor-not-allowed disabled:opacity-30"
            aria-label={`Ver ${title.toLowerCase()} anteriores`}
            data-testid={`button-media-previous-${group}`}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollCarousel(1)}
            disabled={assets.length < 2}
            className="flex h-10 w-10 items-center justify-center border border-[#14051f]/30 transition-colors hover:bg-[#14051f] hover:text-[#f7f1fb] disabled:cursor-not-allowed disabled:opacity-30"
            aria-label={`Ver próximas ${title.toLowerCase()}`}
            data-testid={`button-media-next-${group}`}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div
        ref={carouselRef}
        className="media-carousel flex snap-x snap-mandatory gap-5 overflow-x-auto pb-3"
        aria-label={`Carrossel de ${title.toLowerCase()} do OZOYO`}
      >
        {assets.map((asset, index) => (
          <div
            key={asset.src}
            className={`shrink-0 snap-start ${
              group === 'fotos'
                ? 'w-[84vw] sm:w-[70vw] lg:w-[44vw]'
                : 'w-[84vw] sm:w-[52vw] lg:w-[31vw]'
            }`}
          >
            <DownloadCard asset={asset} index={index} group={group} />
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between">
        <span className="mono-label text-[#89788f]">{sectionNumber} / {String(assets.length).padStart(2, '0')} MATERIAIS</span>
        <span className="mono-label text-[#89788f]">ARRASTE OU USE AS SETAS</span>
      </div>
    </section>
  );
}

function VideoDownloads() {
  return (
    <section className="mt-16 border-t border-[#14051f]/20 pt-8" data-testid="media-videos">
      <div className="mb-8 border-b border-[#14051f]/20 pb-7">
        <span className="mono-label text-[#c870dc]">03 / DISPONÍVEL</span>
        <h2 className="display mt-4 text-[clamp(2.4rem,5vw,5rem)] font-medium lowercase leading-[.86] tracking-[-.07em]">
          Vídeos para divulgação
        </h2>
        <p className="mt-5 max-w-[560px] text-sm leading-6 text-[#89788f]">
          Assista à prévia e baixe os vídeos promocionais em alta qualidade para publicar nas redes sociais.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {promoVideos.map((video, index) => (
          <article key={video.downloadSrc} className="group border border-[#14051f]/20 bg-[#f7f1fb]">
            <div className="relative aspect-[9/16] overflow-hidden bg-[#14051f]">
              <video
                controls
                playsInline
                preload="metadata"
                poster={video.posterSrc}
                className="h-full w-full object-cover"
                aria-label={`Prévia do vídeo ${video.title}`}
                data-testid={`video-promo-${index}`}
              >
                <source src={video.previewSrc} type="video/mp4" />
                Seu navegador não oferece suporte à reprodução de vídeo.
              </video>
            </div>
            <div className="p-5">
              <div className="flex items-start justify-between gap-5">
                <div>
                  <span className="mono-label text-[#89788f]">{video.meta}</span>
                  <h3 className="display mt-2 text-2xl font-medium lowercase tracking-[-.04em]">{video.title}</h3>
                </div>
                <span className="mono-label text-[#c870dc]">{String(index + 1).padStart(2, '0')}</span>
              </div>
              <a
                href={video.downloadSrc}
                download={video.fileName}
                className="mt-5 flex items-center justify-between border-t border-[#14051f]/20 pt-4 transition-colors hover:text-[#c870dc]"
                data-testid={`link-download-video-${index}`}
              >
                <span className="mono-label">BAIXAR VÍDEO</span>
                <Download className="h-4 w-4 transition-transform group-hover:translate-y-1" />
              </a>
            </div>
          </article>
        ))}
      </div>
      <div className="mt-3">
        <span className="mono-label text-[#89788f]">03 / {String(promoVideos.length).padStart(2, '0')} MATERIAL</span>
      </div>
    </section>
  );
}

function MediaKitPage() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <main className="site-shell noise min-h-screen bg-[#eee6f4] text-[#14051f]" data-testid="page-media-kit">
      <Header menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      <section className="pb-24 pt-32 md:pb-36 md:pt-40">
        <div className="container-wide">
          <div className="flex flex-col gap-8 border-b border-[#14051f]/20 pb-12 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="mono-label text-[#c870dc]">OZOYO / PRESS ASSETS</span>
              <h1 className="display mt-5 text-[clamp(4rem,10vw,10rem)] font-medium lowercase leading-[.8] tracking-[-.09em]">Downloads<span className="text-[#c870dc]">.</span></h1>
              <p className="mt-8 max-w-[520px] text-sm leading-7 text-[#89788f]">
                Logos, fotos e vídeos oficiais disponíveis para divulgação. Baixe cada arquivo separadamente.
              </p>
            </div>
            <AppLink
              href={`${basePath || ''}/`}
              className="mono-label flex w-fit items-center gap-3 border border-[#14051f] px-5 py-4 transition-colors hover:bg-[#14051f] hover:text-[#f7f1fb]"
              testId="link-media-kit-home"
            >
              <ArrowDown className="h-4 w-4 rotate-90" /> VOLTAR AO SITE
            </AppLink>
          </div>

          <MediaCarousel
            assets={logoAssets}
            group="logos"
            sectionNumber="01"
            title="Logos oficiais"
            description="Acesse o logo oficial do OZOYO para divulgação e produção de conteúdo."
          />
          <MediaCarousel
            assets={photoAssets}
            group="fotos"
            sectionNumber="02"
            title="Fotos oficiais"
            description="Deslize para conhecer e baixar os retratos e registros oficiais do OZOYO."
          />
          <VideoDownloads />
        </div>
      </section>
      <Footer />
    </main>
  );
}

function Footer() {
  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  return (
    <footer className="bg-[#14051f] py-12 text-[#f7f1fb]" data-testid="section-footer">
      <div className="container-wide">
        <div className="flex flex-col gap-12 border-b border-[#f7f1fb]/20 pb-16 md:flex-row md:items-end md:justify-between">
          <div>
            <img src="/images/ozoyo-simbolo-preto.png" alt="Símbolo OZOYO" className="h-16 w-16 object-contain invert" data-testid="img-footer-logo" />
            <p className="mono-label mt-7 max-w-[250px] leading-5 text-[#89788f]">A música começa no corpo.<br />O resto é frequência.</p>
          </div>
          <div className="flex gap-7">
            <AppLink href="https://www.instagram.com/ozoyomusic/" external className="underline-link mono-label" testId="link-footer-instagram">Instagram</AppLink>
            <AppLink href="https://soundcloud.com/ozoyo-music" external className="underline-link mono-label" testId="link-footer-soundcloud">SoundCloud</AppLink>
            <AppLink href="https://www.youtube.com/@OzoyoMusic" external className="underline-link mono-label" testId="link-footer-youtube">YouTube</AppLink>
          </div>
        </div>
        <div className="flex flex-col justify-between gap-4 pt-6 sm:flex-row">
          <span className="mono-label text-[#89788f]">© 2024 OZOYO / TODOS OS DIREITOS RESERVADOS</span>
          <button type="button" onClick={scrollTop} className="mono-label flex items-center gap-2 text-[#c870dc]" data-testid="button-footer-top">Voltar ao topo <ArrowDown className="h-3 w-3 rotate-180" /></button>
        </div>
      </div>
    </footer>
  );
}

function Lightbox({ index, onClose, onChange }: { index: number; onClose: () => void; onChange: (index: number) => void }) {
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowLeft') onChange((index - 1 + images.length) % images.length);
      if (event.key === 'ArrowRight') onChange((index + 1) % images.length);
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [index, onClose, onChange]);

  const image = images[index];
  return (
    <div className="lightbox-backdrop fixed inset-0 z-50 flex items-center justify-center p-5 md:p-10" role="dialog" aria-modal="true" aria-label="Visualização da galeria" data-testid="lightbox-gallery">
      <button type="button" onClick={onClose} aria-label="Fechar galeria" className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center border border-[#f7f1fb]/30 text-[#f7f1fb] transition-colors hover:bg-[#f7f1fb] hover:text-[#14051f] md:right-8 md:top-8" data-testid="button-close-lightbox"><X className="h-5 w-5" /></button>
      <button type="button" onClick={() => onChange((index - 1 + images.length) % images.length)} aria-label="Imagem anterior" className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-[#f7f1fb] md:left-8" data-testid="button-lightbox-previous"><ChevronLeft className="h-7 w-7" /></button>
      <div className="flex max-h-[90vh] max-w-[min(88vw,1000px)] flex-col items-center">
        <img src={image.src} alt={image.alt} className="max-h-[77vh] w-auto max-w-full object-contain" data-testid={`img-lightbox-${index}`} />
        <div className="mt-5 flex w-full items-center justify-between gap-8 text-[#f7f1fb]">
          <span className="mono-label">{image.label}</span>
          <span className="mono-label text-[#89788f]">{index + 1} / {images.length}</span>
        </div>
      </div>
      <button type="button" onClick={() => onChange((index + 1) % images.length)} aria-label="Próxima imagem" className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-[#f7f1fb] md:right-8" data-testid="button-lightbox-next"><ChevronRight className="h-7 w-7" /></button>
    </div>
  );
}

function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const closeLightbox = () => setLightboxIndex(null);
  return (
    <main className="site-shell noise" data-testid="page-home">
      <Header menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      <Hero />
      <MediaKitSection />
      <Intro />
      <Marquee />
      <Sound />
      <ArtistNote />
      <Gallery onOpen={setLightboxIndex} />
      <Booking />
      <Footer />
      {lightboxIndex !== null && <Lightbox index={lightboxIndex} onClose={closeLightbox} onChange={setLightboxIndex} />}
    </main>
  );
}

function Router() {
  return (
    <RoutedErrorBoundary>
      <Switch>
        <Route path="/media-kit" component={MediaKitPage} />
        <Route path="/" component={Home} />
        <Route component={NotFound} />
      </Switch>
    </RoutedErrorBoundary>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;