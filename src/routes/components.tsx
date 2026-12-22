import { ComponentSidebar } from "@/site/component-sidebar"
import { SectionLayout } from "@/site/section-layout"

export default function ComponentsLayout() {
  return (
    <SectionLayout
      label="components"
      sidebar={(close) => <ComponentSidebar onNavigate={close} />}
    />
  )
}
