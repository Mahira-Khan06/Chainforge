import {
  faBolt, faBook, faDroplet, faPersonRunning, faSpa, faDumbbell,
  faCarrot, faBed, faPenNib, faBullseye, faGuitar, faLeaf,
  faBrain, faHeart, faSun, faBicycle, faCode, faMugHot,
  faPills, faPaintbrush, faMusic, faSeedling, faGraduationCap, faPhone,
} from '@fortawesome/free-solid-svg-icons';

export const ICON_MAP = {
  bolt: faBolt,
  book: faBook,
  droplet: faDroplet,
  running: faPersonRunning,
  spa: faSpa,
  dumbbell: faDumbbell,
  carrot: faCarrot,
  bed: faBed,
  pen: faPenNib,
  target: faBullseye,
  guitar: faGuitar,
  leaf: faLeaf,
  brain: faBrain,
  heart: faHeart,
  sun: faSun,
  bike: faBicycle,
  code: faCode,
  coffee: faMugHot,
  pills: faPills,
  paint: faPaintbrush,
  music: faMusic,
  seedling: faSeedling,
  study: faGraduationCap,
  call: faPhone,
};

export const ICON_OPTIONS = Object.keys(ICON_MAP);

export const getIcon = (key) => ICON_MAP[key] || faBolt;