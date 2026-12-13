import { PROJECTS, type ArchitectureEdge, type ArchitectureNode } from './projectCaseStudies';

const route = ['ui', 'gateway', 'commerce', 'data'];
const project = PROJECTS.find(item => item.slug === 'ourbusway');

function getTrace() {
  if (!project || project.confidential) return null;

  const { architecture } = project;
  const nodes = route.map(id => architecture.nodes.find(node => node.id === id));
  const edges = route.slice(1).map((to, index) =>
    architecture.edges.find(edge => edge.from === route[index] && edge.to === to),
  );

  if (!nodes.every((node): node is ArchitectureNode => Boolean(node)) ||
      !edges.every((edge): edge is ArchitectureEdge => Boolean(edge))) return null;

  return { slug: project.slug, title: project.title, nodes, edges };
}

export const ourBusWayTrace = getTrace();
