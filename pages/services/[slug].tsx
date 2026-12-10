import { services, serviceBy } from '../../lib/site'
import { Detail } from '../../components/Detail'
import type { GetStaticProps } from 'next'
export const getStaticPaths = async () => ({
  paths: services.map((s) => ({ params: { slug: s.slug } })),
  fallback: false,
})
export const getStaticProps: GetStaticProps = async ({ params }) =>
  serviceBy(String(params?.slug))
    ? { props: { slug: params!.slug } }
    : { notFound: true }
export default function ServicePage({ slug }: { slug: string }) {
  return <Detail s={serviceBy(slug)!} />
}
