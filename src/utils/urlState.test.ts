import { describe, expect, it } from 'vitest';
import { buildUrlPath, buildUrlSearch, parseUrlState } from './urlState';

describe('urlState', () => {
  it('parses empty search string to default state', () => {
    expect(parseUrlState('')).toEqual({
      lessonId: null,
      stepIndex: 0,
      present: false,
    });
  });

  it('parses lesson, 1-indexed step, and present flag', () => {
    expect(parseUrlState('?lesson=qkv&step=2&present=1')).toEqual({
      lessonId: 'qkv',
      stepIndex: 1,
      present: true,
    });
  });

  it('parses clean path routes for lessons and study views', () => {
    expect(parseUrlState('?step=2', '/licao/rag-context')).toEqual({
      lessonId: 'rag-context',
      stepIndex: 1,
      present: false,
    });
    expect(parseUrlState('', '/revisao')).toEqual({
      lessonId: null,
      stepIndex: 0,
      present: false,
      view: 'review',
    });
    expect(parseUrlState('', '/entrevistas')).toEqual({
      lessonId: null,
      stepIndex: 0,
      present: false,
      view: 'interviews',
    });
  });

  it('clamps invalid or non-positive steps to 0', () => {
    expect(parseUrlState('?lesson=mlp&step=0').stepIndex).toBe(0);
    expect(parseUrlState('?lesson=mlp&step=-4').stepIndex).toBe(0);
    expect(parseUrlState('?lesson=mlp&step=abc').stepIndex).toBe(0);
  });

  it('builds clean path URLs for Vercel Analytics tracking', () => {
    expect(buildUrlPath({ lessonId: null, stepIndex: 0, present: false })).toBe('/');
    expect(buildUrlPath({ lessonId: 'perceptron', stepIndex: 0, present: false })).toBe(
      '/licao/perceptron',
    );
    expect(buildUrlPath({ lessonId: 'perceptron', stepIndex: 2, present: true })).toBe(
      '/licao/perceptron?step=3&present=1',
    );
    expect(buildUrlPath({ lessonId: null, stepIndex: 0, present: false, view: 'review' })).toBe(
      '/revisao',
    );
    expect(buildUrlPath({ lessonId: null, stepIndex: 0, present: false, view: 'interviews' })).toBe(
      '/entrevistas',
    );
  });

  it('builds compact query string omitting defaults', () => {
    expect(buildUrlSearch({ lessonId: null, stepIndex: 0, present: false })).toBe('');
    expect(buildUrlSearch({ lessonId: 'resnet', stepIndex: 0, present: false })).toBe(
      '?lesson=resnet',
    );
    expect(buildUrlSearch({ lessonId: 'perceptron', stepIndex: 2, present: true })).toBe(
      '?lesson=perceptron&step=3&present=1',
    );
  });
});
