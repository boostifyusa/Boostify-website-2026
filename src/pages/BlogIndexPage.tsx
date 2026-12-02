import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Navigation } from '../components/Navigation';
import { SeoHead } from '../components/SeoHead';
import { SchemaJSON } from '../components/SchemaJSON';
import { Footer } from '../components/Footer';
import { CTASection } from '../components/CTASection';
import { blogPosts } from '../data/posts';

// Every post in src/data/posts.ts, newest first. Cards use the same pieces as the
// "More From the Blog" strip on each post (image, category pill, title, date),
// plus the post's own excerpt as the short description.
const posts = Object.entries(blogPosts)
  .map(([slug, post]: [string, any]) => ({ slug, ...post }))
  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

export function BlogIndexPage() {
  return (
    <div className="min-h-screen bg-white selection:bg-orange selection:text-white">
      <SeoHead
        title="Blog | Web Design, Local SEO & Google Ads Guides | Boostify USA"
        description="Plain guides from Boostify USA on web design, local SEO, Google Ads and getting more calls from your website, written for Fresno and Central Valley businesses."
        canonicalUrl="/blog"
      />
      <SchemaJSON
        type="CollectionPage"
        data={{
          name: 'Boostify USA Blog',
          url: 'https://boostifyusa.com/blog',
          description: 'Guides on web design, local SEO, Google Ads and getting more calls from your website.',
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: posts.map((p, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: p.title,
              url: `https://boostifyusa.com/blog/${p.slug}`
            }))
          }
        }}
      />
      <SchemaJSON
        type="BreadcrumbList"
        data={{
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://boostifyusa.com/' },
            { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://boostifyusa.com/blog' }
          ]
        }}
      />
      <Navigation />

      <main className="pt-28 md:pt-40">
        {/* Page Header */}
        <section className="px-6 mb-16 md:mb-24">
          <div className="max-w-7xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange/10 text-orange text-sm font-bold uppercase tracking-wider mb-8">
              <span className="w-2 h-2 rounded-full bg-orange" />
              Blog
            </div>

            <motion.h1
              initial={{ opacity: 1, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-5xl md:text-7xl font-black text-dark mb-8 tracking-tighter leading-[0.95]">
              Notes on web design and{' '}
              <span className="relative inline-block px-2 isolate">
                <span className="absolute inset-0 bg-orange/20 -skew-y-2 rounded-sm -z-10" />
                local SEO
              </span>
            </motion.h1>

            <p className="text-xl md:text-2xl text-gray font-medium max-w-3xl mx-auto leading-relaxed">
              Plain guides on websites, Google rankings, ads and reviews for local businesses in Fresno and the Central Valley.
            </p>
          </div>
        </section>

        {/* All posts */}
        <section className="px-6 pb-24 md:pb-32">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
              {posts.map((post) =>
                <Link
                  key={post.slug}
                  to={`/blog/${post.slug}`}
                  className="group block">

                  <div className="rounded-2xl overflow-hidden aspect-[16/10] mb-4 bg-light">
                    <img
                      src={post.featuredImage}
                      alt={post.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />

                  </div>
                  <span className="inline-block px-2.5 py-0.5 bg-orange/10 text-orange text-[10px] font-bold uppercase tracking-wider rounded-full mb-2">
                    {post.category}
                  </span>
                  <h2 className="text-lg font-bold text-dark tracking-tight group-hover:text-orange transition-colors leading-snug mb-2">
                    {post.title}
                  </h2>
                  <p className="text-gray font-medium leading-relaxed mb-2">
                    {post.excerpt}
                  </p>
                  <span className="text-sm text-gray font-medium">
                    {post.date} · {post.readTime}
                  </span>
                </Link>
              )}
            </div>
          </div>
        </section>

        <CTASection />
      </main>

      <Footer />
    </div>);

}
