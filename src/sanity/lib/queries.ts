import { groq } from 'next-sanity'

// Site Settings (singleton)
export const SITE_SETTINGS_QUERY = groq`*[_type == "siteSettings"][0]`

// Services
export const ALL_SERVICES_QUERY = groq`*[_type == "service"] | order(order asc) {
  _id, title, slug, description, image, features, whatsappMessage
}`

export const FEATURED_SERVICES_QUERY = groq`*[_type == "service"] | order(order asc) [0...3] {
  _id, title, slug, description, image
}`

// Gallery
export const ALL_GALLERY_QUERY = groq`*[_type == "galleryItem"] | order(date desc) {
  _id, title, image, category, description, date
}`

export const FEATURED_GALLERY_QUERY = groq`*[_type == "galleryItem" && featured == true] | order(date desc) [0...6] {
  _id, title, image, category
}`

// Builds
export const ALL_BUILDS_QUERY = groq`*[_type == "build"] | order(_createdAt asc) {
  _id, title, slug, subtitle, nickname, heroImage, stats, tag
}`

export const BUILD_BY_SLUG_QUERY = groq`*[_type == "build" && slug.current == $slug][0] {
  _id, title, subtitle, nickname, nicknameTranslation,
  heroImage, heroVideo, story, storyBlocks, stats, specTabs,
  gallery, angleShowcase, buildDuration, buildHours, dynoStats, tag,
  featuredVideoUrl
}`

export const FEATURED_BUILD_QUERY = groq`*[_type == "build"] | order(_createdAt asc) [0] {
  _id, title, slug, subtitle, nickname, heroImage, stats,
  "description": coalesce(story, "")
}`

// Team
export const ALL_TEAM_QUERY = groq`*[_type == "teamMember"] | order(order asc) {
  _id, name, role, photo, bio
}`

// Awards
export const ALL_AWARDS_QUERY = groq`*[_type == "award"] | order(order asc) {
  _id, title, year, image
}`

// Testimonials
export const ALL_TESTIMONIALS_QUERY = groq`*[_type == "testimonial"] {
  _id, quote, clientName, carModel
}`

export const FEATURED_TESTIMONIALS_QUERY = groq`*[_type == "testimonial" && featured == true] {
  _id, quote, clientName, carModel
}`

// Velocity Forged Wheels
export const ALL_WHEELS_QUERY = groq`*[_type == "wheelProduct"] | order(order asc) {
  _id, model, slug, description, image, specs
}`

// Blog
export const ALL_POSTS_QUERY = groq`*[_type == "blogPost"] | order(publishedAt desc) {
  _id, title, slug, coverImage, excerpt, category, publishedAt
}`

export const POST_BY_SLUG_QUERY = groq`*[_type == "blogPost" && slug.current == $slug][0] {
  _id, title, slug, coverImage, excerpt, body, category, publishedAt
}`

export const FEATURED_POSTS_QUERY = groq`*[_type == "blogPost" && featured == true] | order(publishedAt desc) [0...3] {
  _id, title, slug, coverImage, excerpt, category, publishedAt
}`

// Brand Logos
export const ALL_BRAND_LOGOS_QUERY = groq`*[_type == "brandLogo"] | order(order asc) {
  _id, name, logo
}`
