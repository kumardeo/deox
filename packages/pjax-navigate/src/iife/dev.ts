// The IIFE build of `pjax-navigate/dev`: exposes `dev()` as `PJAX.dev()`.
import { dev } from '../dev/index';
import { getPjaxGlobal } from './global';

getPjaxGlobal().dev = dev;
