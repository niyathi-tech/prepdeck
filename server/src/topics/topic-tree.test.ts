import { describe, expect, it } from 'vitest';
import { wouldCreateCycle } from './topic-tree.js';

//  js
//  ├── closures
//  │   └── gotchas
//  └── promises
//  react
const topics = [
  { id: 'js', parentId: null },
  { id: 'closures', parentId: 'js' },
  { id: 'gotchas', parentId: 'closures' },
  { id: 'promises', parentId: 'js' },
  { id: 'react', parentId: null },
];

describe('wouldCreateCycle', () => {
  it('blocks moving a topic into itself', () => {
    expect(wouldCreateCycle(topics, 'js', 'js')).toBe(true);
  });

  it('blocks moving a topic into its child or grandchild', () => {
    expect(wouldCreateCycle(topics, 'js', 'closures')).toBe(true);
    expect(wouldCreateCycle(topics, 'js', 'gotchas')).toBe(true);
  });

  it('allows moving into a sibling or another branch', () => {
    expect(wouldCreateCycle(topics, 'closures', 'promises')).toBe(false);
    expect(wouldCreateCycle(topics, 'gotchas', 'react')).toBe(false);
  });

  it('stops on data that already has a loop', () => {
    const broken = [
      { id: 'a', parentId: 'b' },
      { id: 'b', parentId: 'a' },
    ];
    expect(wouldCreateCycle(broken, 'x', 'a')).toBe(true);
  });
});
