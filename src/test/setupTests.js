import { instalarApiPrueba } from './apiPrueba.js';
import matchers from '@testing-library/jasmine-dom';
import 'bootstrap/dist/css/bootstrap.min.css';

const domMatchers = matchers.default?.default ?? matchers.default ?? matchers;

beforeEach(() => {
  instalarApiPrueba();
  jasmine.getEnv().addMatchers(domMatchers);
});
