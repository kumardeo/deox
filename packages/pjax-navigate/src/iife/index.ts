// The IIFE build of `pjax-navigate`: exposes the API on the global `PJAX`.
import * as PjaxNavigate from '../index';
import { getPjaxGlobal } from './global';

Object.assign(getPjaxGlobal(), PjaxNavigate);
