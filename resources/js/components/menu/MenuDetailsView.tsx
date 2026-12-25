import React from 'react';
import {TMenu, IMenuTranslation} from '@/types/Menu'
import {IIngridient} from '@/types/Ingridient';
import {IPreference} from '@/types/Preference';
import {IExtra} from '@/types/Extra';
import { IPortionPrice, IPrice } from '@/types/Prices';

interface IProps {
  currentItem: TMenu;
  closeModal?: () => void;
}

export class MenuDetailsView extends React.Component<IProps> {

  // Country Flag Helper for Languages
  private getFlag = (lang: string): string => {
    const flags: Record<string, string> = {
      eng: '🇬🇧',
      cat: '🇪🇸',
      fra: '🇫🇷',
      deu: '🇩🇪',
      ita: '🇮🇹',
      sr: '🇷🇸',
      hr: '🇭🇷',
      bs: '🇧🇦',
      ru: '🇷🇺',
    };
    return flags[lang.toLowerCase()] || '🌐';
  };

  // Helper to format price values safely
  private formatPrice = (priceData: number | IPrice | IPrice[] | undefined): string => {
    if (typeof priceData === 'number') return `$${priceData.toFixed(2)}`;
    if (Array.isArray(priceData) && priceData.length > 0) return `$${priceData[0].price.toFixed(2)}`;
    if (priceData && typeof priceData === 'object' && 'price' in priceData) {
      return `$${(priceData as IPrice).price.toFixed(2)}`;
    }
    return '';
  };

  render() {
    const { currentItem, closeModal } = this.props;

    if (!currentItem) {
      return <div className="p-4 text-center text-muted">No menu item data provided.</div>;
    }

    const portions: IPortionPrice[] = (currentItem.portions || currentItem.prices || []) as IPortionPrice[];
    const ingredients: IIngridient[] = currentItem.ingridients || [];
    const preferences: IPreference[] = currentItem.preferences || [];
    const extras: IExtra[] = currentItem.extras || [];
    const translations = currentItem.translations || {};

    return (
      <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
        {/* Header Section */}
        <div className="card-header bg-white border-0 pt-4 px-4 d-flex justify-content-between align-items-center">
          <div>
            <h3 className="fw-bold mb-1">{currentItem.name}</h3>
            <div className="d-flex align-items-center gap-2 text-muted small">
              {currentItem.prep_time && (
                <span>⏱️ {currentItem.prep_time} mins prep</span>
              )}
              {currentItem.quantity && (
                <span>• 📦 Qty: {currentItem.quantity}</span>
              )}
            </div>
          </div>
          {closeModal && (
            <button 
              type="button" 
              className="btn-close" 
              onClick={closeModal} 
              aria-label="Close" 
            />
          )}
        </div>

        <div className="card-body p-4">
          <div className="row g-4">
            
            {/* Left Column: Image & Basic Info */}
            <div className="col-12 col-md-5">
              {currentItem.picture ? (
                <img
                  src={typeof currentItem.picture === 'string' ? currentItem.picture : '#'}
                  alt={currentItem.name}
                  className="img-fluid rounded-3 mb-3 w-100 object-fit-cover"
                  style={{ maxHeight: '240px' }}
                />
              ) : (
                <div 
                  className="bg-light rounded-3 d-flex align-items-center justify-center text-muted mb-3" 
                  style={{ height: '200px' }}
                >
                  No image available
                </div>
              )}

              {/* Main Description */}
              <div className="mb-3">
                <label className="text-uppercase text-secondary fw-bold small mb-1">
                  Description
                </label>
                <p className="text-dark mb-0">{currentItem.description || 'No description available.'}</p>
              </div>

              {/* Portion Prices */}
              {portions.length > 0 && (
                <div className="mb-3">
                  <label className="text-uppercase text-secondary fw-bold small mb-2 d-block">
                    Portions & Pricing
                  </label>
                  <div className="d-flex flex-column gap-2">
                    {portions.map((portion, idx) => (
                      <div 
                        key={portion.id || idx} 
                        className="d-flex justify-content-between align-items-center bg-light px-3 py-2 rounded-3 border"
                      >
                        <span className="fw-semibold text-dark">{portion.name}</span>
                        <span className="badge bg-success fs-6 fw-bold">
                          {this.formatPrice(portion.price || portion.prices)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Badges & Translations */}
            <div className="col-12 col-md-7">
              
              {/* Ingredients Badge Section */}
              {ingredients.length > 0 && (
                <div className="mb-4">
                  <label className="text-uppercase text-secondary fw-bold small mb-2 d-block">
                    Ingredients
                  </label>
                  <div className="d-flex flex-wrap gap-2">
                    {ingredients.map((ing) => (
                      <span 
                        key={ing.id} 
                        className="px-3 py-1.5 rounded-pill bg-primary bg-opacity-10 text-primary fw-bold fs-7"
                        style={{ border: 'none' }}
                      >
                        {ing.name} {ing.is_vegan && '🌱'}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Preferences Badge Section */}
              {preferences.length > 0 && (
                <div className="mb-4">
                  <label className="text-uppercase text-secondary fw-bold small mb-2 d-block">
                    Preferences
                  </label>
                  <div className="d-flex flex-wrap gap-2">
                    {preferences.map((pref) => (
                      <span 
                        key={pref.id} 
                        className="px-3 py-1.5 rounded-pill bg-info bg-opacity-10 text-info-emphasis fw-semibold fs-7"
                      >
                        {pref.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Extras Section */}
              {extras.length > 0 && (
                <div className="mb-4">
                  <label className="text-uppercase text-secondary fw-bold small mb-2 d-block">
                    Extras
                  </label>
                  <div className="d-flex flex-wrap gap-2">
                    {extras.map((extra) => (
                      <span 
                        key={extra.id} 
                        className="px-3 py-1.5 rounded-pill bg-secondary bg-opacity-10 text-dark fw-semibold fs-7 d-inline-flex align-items-center gap-1"
                      >
                        <span>{extra.name}</span>
                        {(extra.price || extra.prices) && (
                          <span className="text-primary font-bold">
                            (+{this.formatPrice(extra.price || extra.prices)})
                          </span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Improved Languages & Translations Section */}
              {Object.keys(translations).length > 0 && (
                <div className="mt-4 pt-3 border-top">
                  <label className="text-uppercase text-secondary fw-bold small mb-3 d-block">
                    Translations
                  </label>
                  <div className="row g-2">
                    {Object.entries(translations).map(([lang, translation]: [string, IMenuTranslation]) => (
                      <div key={lang} className="col-12">
                        <div className="border rounded-3 p-3 bg-light bg-opacity-50">
                          <div className="d-flex align-items-center justify-content-between mb-2">
                            <div className="d-flex align-items-center gap-2">
                              <span className="fs-5">{this.getFlag(lang)}</span>
                              <span className="badge bg-dark px-2.5 py-1 text-uppercase">
                                {lang}
                              </span>
                            </div>
                          </div>

                          <div className="mb-1">
                            <span className="fw-semibold text-dark me-2">Name:</span>
                            <span className="text-secondary">{translation.name || '-'}</span>
                          </div>

                          <div>
                            <span className="fw-semibold text-dark me-2">Description:</span>
                            <span className="text-muted small">
                              {translation.description || '-'}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      </div>
    );
  }
}