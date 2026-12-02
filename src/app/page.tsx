import { EditorialHome } from "@/components/home/EditorialHome"
import "@/components/home/editorial.css"
import { getBlogPosts } from "@/lib/blog"

export default async function Home() {
  const posts = await getBlogPosts()
  return <EditorialHome posts={posts} />
}
