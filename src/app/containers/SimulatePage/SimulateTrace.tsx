import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { translations } from 'locales/i18n';
import { CopyButton } from '@cfxjs/sirius-next-common/dist/components/CopyButton';
import { formatAddress } from 'utils';
import styled from 'styled-components';
import IconInfo from 'images/info.svg';
import { Tooltip } from '@cfxjs/sirius-next-common/dist/components/Tooltip';
import { Switch } from '@cfxjs/sirius-next-common/dist/components/Switch';
import { renderAddress } from 'utils/tableColumns/utils';
import { media } from '@cfxjs/sirius-next-common/dist/utils/media';
import { ListTrace } from '../Transactions/ListTrace';
import { TreeTrace } from '../Transactions/TreeTrace';
import { TreeTraceForUI } from '@cfxjs/sirius-next-common/dist/utils/hooks/useTxTrace';
import { AddressNameMap } from '@cfxjs/sirius-next-common/dist/utils/request.types';

export const SimulateTrace = ({
  from,
  to,
  nameMap,
  total = 0,
  list = [],
  isLoading,
}: {
  from?: string;
  to?: string;
  isLoading?: boolean;
  total?: number;
  list?: TreeTraceForUI[];
  nameMap?: Record<string, AddressNameMap>;
}) => {
  const { t } = useTranslation();
  const [showProxyCall, setShowProxyCall] = useState(false);
  const [viewMode, setViewMode] = useState('tree');

  const fromContent = () => (
    <StyledAddressContainer>
      {from ? (
        <>
          {renderAddress(
            from,
            { nameMap },
            {
              showVerificationName: true,
            },
          )}{' '}
          <CopyButton copyText={formatAddress(from)} />
        </>
      ) : (
        '--'
      )}
    </StyledAddressContainer>
  );
  const toContent = () => (
    <StyledAddressContainer>
      {to ? (
        <>
          {renderAddress(
            to,
            { nameMap },
            {
              showVerificationName: true,
            },
          )}{' '}
          <CopyButton copyText={formatAddress(to)} />
        </>
      ) : (
        '--'
      )}
    </StyledAddressContainer>
  );

  return (
    <StyledContainer>
      <StyledTipWrapper>
        <div className="tip-title">
          {t(translations.transaction.internalTxnsTip.from)} {fromContent()}{' '}
          {t(translations.transaction.internalTxnsTip.to)} {toContent()}{' '}
          {t(translations.transaction.internalTxnsTip.produced)}{' '}
          <StyledCountWrapper>{total}</StyledCountWrapper>{' '}
          {t(translations.transaction.internalTxnsTip.txns, { count: total })}
        </div>
        <StyledAdvancedWrapper>
          <div className="advanced-filter">
            <Tooltip
              title={t(translations.transaction.txTrace.tooltip.proxyCall)}
            >
              <img src={IconInfo} alt="tips" />
            </Tooltip>
            {t(translations.transaction.txTrace.proxyCall)}
            <Switch
              checked={showProxyCall}
              onChange={e => setShowProxyCall(e)}
              size="small"
            />
          </div>
          <div className="advanced-filter">
            <Tooltip
              title={t(translations.transaction.txTrace.tooltip.listView)}
            >
              <img src={IconInfo} alt="tips" />
            </Tooltip>
            {t(translations.transaction.txTrace.listView)}
            <Switch
              checked={viewMode === 'list'}
              onChange={e => setViewMode(e ? 'list' : 'tree')}
              size="small"
            />
          </div>
        </StyledAdvancedWrapper>
      </StyledTipWrapper>
      {viewMode === 'list' ? (
        <ListTrace
          data={list}
          loading={isLoading}
          showProxyCall={showProxyCall}
        />
      ) : (
        <TreeTrace
          data={list}
          loading={isLoading}
          showProxyCall={showProxyCall}
        />
      )}
    </StyledContainer>
  );
};

const StyledContainer = styled.div`
  background: #fff;
  padding: 6px 24px;
`;

const StyledAddressContainer = styled.div`
  display: inline-flex;
  align-items: center;
`;

const StyledTipWrapper = styled.span`
  color: #94a3b6;
  display: flex;
  align-items: center;
  height: 64px;
  border-bottom: 1px solid #ebeced;
  .tip-title {
    flex: 1;
  }
  ${media.s} {
    flex-direction: column;
    height: auto;
  }
`;

const StyledCountWrapper = styled.span`
  color: #1e3de4;
`;
const StyledAdvancedWrapper = styled.div`
  display: flex;
  gap: 16px;
  .advanced-filter {
    display: flex;
    align-items: center;
    gap: 6px;
  }
`;
