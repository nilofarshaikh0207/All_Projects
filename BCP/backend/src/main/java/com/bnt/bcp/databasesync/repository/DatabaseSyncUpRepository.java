package com.bnt.bcp.databasesync.repository;


import com.bnt.bcp.databasesync.dto.FilterDataDto;
import com.bnt.bcp.entity.*;
import com.querydsl.core.types.Predicate;
import com.querydsl.core.types.dsl.DateTimePath;
import com.querydsl.jpa.impl.JPAQuery;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.stereotype.Repository;

import java.sql.Timestamp;
import java.util.List;

@Repository
@SuppressWarnings({ "rawtypes", "unchecked" })
public class DatabaseSyncUpRepository {

    @PersistenceContext
    public EntityManager entityManager;


    public List<Merchant> getMerchantData(FilterDataDto filterDataDto) {
        QMerchant merchant = QMerchant.merchant;
        JPAQuery jpaQuery = null;
        jpaQuery = new JPAQuery(entityManager);
        if (filterDataDto == null) {
            jpaQuery.from(merchant);
        } else {
            Predicate date = getTimestampPredicate(merchant.createdOn, merchant.updatedOn, filterDataDto.getFromDate(),
                    filterDataDto.getToDate());
            jpaQuery.from(merchant).where(date).orderBy(merchant.updatedOn.asc()).orderBy(merchant.updatedOn.asc());
        }
        return jpaQuery.fetch();
    }


    public List<MerchantInstitution> getMerchantInstitutionData(FilterDataDto filterDataDto) {
        QMerchantInstitution merchantIns = QMerchantInstitution.merchantInstitution;
        JPAQuery jpaQuery = null;
        jpaQuery = new JPAQuery(entityManager);
        if (filterDataDto == null) {
            jpaQuery.from(merchantIns);
        } else {
            Predicate date = getTimestampPredicate(merchantIns.createdOn, merchantIns.updatedOn,
                    filterDataDto.getFromDate(), filterDataDto.getToDate());
            jpaQuery.from(merchantIns).where(date).orderBy(merchantIns.updatedOn.asc());
        }
        return jpaQuery.fetch();
    }


    public List<Location> getLocationData(FilterDataDto filterDataDto) {
        QLocation location = QLocation.location;
        JPAQuery jpaQuery = null;
        jpaQuery = new JPAQuery(entityManager);

        if (filterDataDto == null) {
            jpaQuery.from(location);
        } else {
            Predicate date = getTimestampPredicate(location.createdOn, location.updatedOn, filterDataDto.getFromDate(),
                    filterDataDto.getToDate());
            jpaQuery.from(location).where(date).orderBy(location.updatedOn.asc());
        }
        return jpaQuery.fetch();
    }


    public List<DeviceType> getDeviceTypeData(FilterDataDto filterDataDto) {
        QDeviceType deviceType = QDeviceType.deviceType;
        JPAQuery jpaQuery = null;
        jpaQuery = new JPAQuery(entityManager);

        if (filterDataDto == null) {
            jpaQuery.from(deviceType);
        } else {
            Predicate date = getTimestampPredicate(deviceType.createdOn, deviceType.updatedOn,
                    filterDataDto.getFromDate(), filterDataDto.getToDate());
            jpaQuery.from(deviceType).where(date).orderBy(deviceType.updatedOn.asc());
        }
        return jpaQuery.fetch();
    }


    public List<Device> getDeviceData(FilterDataDto filterDataDto) {
        QDevice device = QDevice.device;
        JPAQuery jpaQuery = null;
        jpaQuery = new JPAQuery(entityManager);

        if (filterDataDto == null) {
            jpaQuery.from(device);
        } else {
            Predicate date = getTimestampPredicate(device.createdOn, device.updatedOn, filterDataDto.getFromDate(),
                    filterDataDto.getToDate());
            jpaQuery.from(device).where(date).orderBy(device.updatedOn.asc()).orderBy(device.updatedOn.desc());
        }
        return jpaQuery.fetch();
    }


    public List<Country> getCountry(FilterDataDto filterDataDto) {
        QCountry country = QCountry.country;
        JPAQuery jpaQuery = null;
        jpaQuery = new JPAQuery(entityManager);
        if (filterDataDto == null) {
            jpaQuery.from(country);
        } else {
            Predicate date = getTimestampPredicate(country.createdOn, country.updatedOn, filterDataDto.getFromDate(),
                    filterDataDto.getToDate());
            jpaQuery.from(country).where(date).orderBy(country.updatedOn.asc());
        }
        return jpaQuery.fetch();
    }


    public List<CountryState> getCountryState(FilterDataDto filterDataDto) {
        QCountryState cs = QCountryState.countryState;
        JPAQuery jpaQuery = null;
        jpaQuery = new JPAQuery(entityManager);
        if (filterDataDto == null) {
            jpaQuery.from(cs);
        } else {
            Predicate date = getTimestampPredicate(cs.createdOn, cs.updatedOn, filterDataDto.getFromDate(),
                    filterDataDto.getToDate());
            jpaQuery.from(cs).where(date).orderBy(cs.updatedOn.asc());
        }
        return jpaQuery.fetch();
    }


    public List<Currency> getCurrency(FilterDataDto filterDataDto) {
        QCurrency currency = QCurrency.currency;
        JPAQuery jpaQuery = null;
        jpaQuery = new JPAQuery(entityManager);
        if (filterDataDto == null) {
            jpaQuery.from(currency);
        } else {
            Predicate date = getTimestampPredicate(currency.createdOn, currency.updatedOn, filterDataDto.getFromDate(),
                    filterDataDto.getToDate());
            jpaQuery.from(currency).where(date).orderBy(currency.updatedOn.asc());
        }
        return jpaQuery.fetch();
    }


    public List<AcquirerIdConfig> getAcquirerIdConfig(FilterDataDto filterDataDto) {
        QAcquirerIdConfig acqidconfig = QAcquirerIdConfig.acquirerIdConfig;
        JPAQuery jpaQuery = null;
        jpaQuery = new JPAQuery(entityManager);

        if (filterDataDto == null) {
            jpaQuery.from(acqidconfig);
        } else {
            Predicate date = getTimestampPredicate(acqidconfig.createdOn, acqidconfig.updatedOn,
                    filterDataDto.getFromDate(), filterDataDto.getToDate());
            jpaQuery.from(acqidconfig).where(date).orderBy(acqidconfig.updatedOn.asc());
        }
        return jpaQuery.fetch();
    }


    public List<AcquirerMapping> getAcquirerMapping(FilterDataDto filterDataDto) {
        QAcquirerMapping acqmapping = QAcquirerMapping.acquirerMapping;
        JPAQuery jpaQuery = null;
        jpaQuery = new JPAQuery(entityManager);
        if (filterDataDto == null) {
            jpaQuery.from(acqmapping);
        } else {
            Predicate dateCreatedOn = getTimestampPredicate(acqmapping.createdOn, acqmapping.updatedOn,
                    filterDataDto.getFromDate(), filterDataDto.getToDate());
            jpaQuery.from(acqmapping).where(dateCreatedOn).orderBy(acqmapping.updatedOn.asc());
            ;
        }
        return jpaQuery.fetch();
    }

    public static Predicate getTimestampPredicate(DateTimePath<Timestamp> createdOn, DateTimePath<Timestamp> updatedOn,
                                                  String from, String to) {
        long fromMilliseconds = Long.parseLong(from) * 1000;
        long toMilliseconds = Long.parseLong(to) * 1000;
        Timestamp fromDate = new Timestamp(fromMilliseconds);
        Timestamp toDate = new Timestamp(toMilliseconds);
        Predicate datePredicate = createdOn.between(fromDate, toDate).or(updatedOn.between(fromDate, toDate));
        return datePredicate;
    }

//    public List<BinMaster> getBinMaster(FilterDataDto filterDataDto) {
//        QBinMaster binMaster = QBinMaster.binMaster;
//        JPAQuery jpaQuery = null;
//        jpaQuery = new JPAQuery(entityManager);
//        if (filterDataDto == null) {
//            jpaQuery.from(binMaster);
//        } else {
//            Predicate dateCreatedOn = getTimestampPredicate(binMaster.createdOn, binMaster.updatedOn,
//                    filterDataDto.getFromDate(), filterDataDto.getToDate());
//            jpaQuery.from(binMaster).where(dateCreatedOn).orderBy(binMaster.updatedOn.asc());
//            ;
//        }
//        return jpaQuery.fetch();
//    }


//    public List<BinAccountTypeMaster> getBinAccountTypeMaster(FilterDataDto filterDataDto) {
//        QBinAccountTypeMaster binAccountTypeMaster = QBinAccountTypeMaster.binAccountTypeMaster;
//        JPAQuery jpaQuery = null;
//        jpaQuery = new JPAQuery(entityManager);
//        if (filterDataDto == null) {
//            jpaQuery.from(binAccountTypeMaster);
//        } else {
//            Predicate dateCreatedOn = getTimestampPredicate(binAccountTypeMaster.createdOn,
//                    binAccountTypeMaster.updatedOn, filterDataDto.getFromDate(), filterDataDto.getToDate());
//            jpaQuery.from(binAccountTypeMaster).where(dateCreatedOn).orderBy(binAccountTypeMaster.updatedOn.asc());
//            ;
//        }
//        return jpaQuery.fetch();
//    }


    public List<Institution> getInstitution(FilterDataDto filterDataDto) {
        QInstitution institution = QInstitution.institution;
        JPAQuery jpaQuery = null;
        jpaQuery = new JPAQuery(entityManager);
        if (filterDataDto == null) {
            jpaQuery.from(institution);
        } else {
            Predicate dateCreatedOn = getTimestampPredicate(institution.createdOn, institution.updatedOn,
                    filterDataDto.getFromDate(), filterDataDto.getToDate());
            jpaQuery.from(institution).where(dateCreatedOn).orderBy(institution.updatedOn.asc());
            ;
        }
        return jpaQuery.fetch();
    }


    public List<InstitutionDetail> getInstitutionDetail(FilterDataDto filterDataDto) {
        QInstitutionDetail institutionDetail = QInstitutionDetail.institutionDetail;
        JPAQuery jpaQuery = null;
        jpaQuery = new JPAQuery(entityManager);
        if (filterDataDto == null) {
            jpaQuery.from(institutionDetail);
        } else {
            Predicate dateCreatedOn = getTimestampPredicate(institutionDetail.createdOn, institutionDetail.updatedOn,
                    filterDataDto.getFromDate(), filterDataDto.getToDate());
            jpaQuery.from(institutionDetail).where(dateCreatedOn).orderBy(institutionDetail.updatedOn.asc());
            ;
        }
        return jpaQuery.fetch();
    }


    public List<LookupValue> getLookupValue(FilterDataDto filterDataDto) {
        QLookupValue lookupValue = QLookupValue.lookupValue;
        JPAQuery jpaQuery = null;
        jpaQuery = new JPAQuery(entityManager);
        if (filterDataDto == null) {
            jpaQuery.from(lookupValue);
        } else {
            Predicate dateCreatedOn = getTimestampPredicate(lookupValue.createdOn, lookupValue.updatedOn,
                    filterDataDto.getFromDate(), filterDataDto.getToDate());
            jpaQuery.from(lookupValue).where(dateCreatedOn).orderBy(lookupValue.updatedOn.asc());
            ;
        }
        return jpaQuery.fetch();
    }

    public List<LookupType> getLookupType(FilterDataDto filterDataDto) {
        QLookupType lookupType = QLookupType.lookupType;
        JPAQuery jpaQuery = null;
        jpaQuery = new JPAQuery(entityManager);
        if (filterDataDto == null) {
            jpaQuery.from(lookupType);
        } else {
            Predicate dateCreatedOn = getTimestampPredicate(lookupType.createdOn, lookupType.updatedOn,
                    filterDataDto.getFromDate(), filterDataDto.getToDate());
            jpaQuery.from(lookupType).where(dateCreatedOn).orderBy(lookupType.updatedOn.asc());
            ;
        }
        return jpaQuery.fetch();
    }


    public List<DeviceModel> getDeviceModel(FilterDataDto filterDataDto) {
        QDeviceModel institution = QDeviceModel.deviceModel;
        JPAQuery jpaQuery = null;
        jpaQuery = new JPAQuery(entityManager);
        if (filterDataDto == null) {
            jpaQuery.from(institution);
        } else {
            Predicate dateCreatedOn = getTimestampPredicate(institution.createdOn, institution.updatedOn,
                    filterDataDto.getFromDate(), filterDataDto.getToDate());
            jpaQuery.from(institution).where(dateCreatedOn).orderBy(institution.updatedOn.asc());
        }
        return jpaQuery.fetch();
    }


    public List<DeviceModelConfiguration> getDeviceModelConfiguration(FilterDataDto filterDataDto) {
        QDeviceModelConfiguration institution = QDeviceModelConfiguration.deviceModelConfiguration;
        JPAQuery jpaQuery = null;
        jpaQuery = new JPAQuery(entityManager);
        if (filterDataDto == null) {
            jpaQuery.from(institution);
        } else {
            Predicate dateCreatedOn = getTimestampPredicate(institution.createdOn, institution.updatedOn,
                    filterDataDto.getFromDate(), filterDataDto.getToDate());
            jpaQuery.from(institution).where(dateCreatedOn).orderBy(institution.updatedOn.asc());
            ;
        }
        return jpaQuery.fetch();
    }

    public List<TerminalVendor> getTerminalVendorCnfiguration(FilterDataDto filterDataDto) {
        QTerminalVendor institution = QTerminalVendor.terminalVendor;
        JPAQuery jpaQuery = null;
        jpaQuery = new JPAQuery(entityManager);
        if (filterDataDto == null) {
            jpaQuery.from(institution);
        } else {
            Predicate dateCreatedOn = getTimestampPredicate(institution.createdOn, institution.updatedOn,
                    filterDataDto.getFromDate(), filterDataDto.getToDate());
            jpaQuery.from(institution).where(dateCreatedOn);
        }
        return jpaQuery.fetch();

    }

    public List<TerminalTypeEntity> getTerminalTypeCnfiguration(FilterDataDto filterDataDto) {
        QTerminalTypeEntity institution = QTerminalTypeEntity.terminalTypeEntity;
        JPAQuery jpaQuery = null;
        jpaQuery = new JPAQuery(entityManager);
        if (filterDataDto == null) {
            jpaQuery.from(institution);
        } else {
            Predicate dateCreatedOn = getTimestampPredicate(institution.createdOn, institution.updatedOn,
                    filterDataDto.getFromDate(), filterDataDto.getToDate());
            jpaQuery.from(institution).where(dateCreatedOn);
        }
        return jpaQuery.fetch();
    }

    public List<TerminalSiting> getTerminalSitingCnfiguration(FilterDataDto filterDataDto) {
        QTerminalSiting institution = QTerminalSiting.terminalSiting;
        JPAQuery jpaQuery = null;
        jpaQuery = new JPAQuery(entityManager);
        if (filterDataDto == null) {
            jpaQuery.from(institution);
        } else {
            Predicate dateCreatedOn = getTimestampPredicate(institution.createdOn, institution.updatedOn,
                    filterDataDto.getFromDate(), filterDataDto.getToDate());
            jpaQuery.from(institution).where(dateCreatedOn);
        }
        return jpaQuery.fetch();
    }

    public List<TerminalModel> getTerminalModelCnfiguration(FilterDataDto filterDataDto) {
        QTerminalModel institution = QTerminalModel.terminalModel;
        JPAQuery jpaQuery = null;
        jpaQuery = new JPAQuery(entityManager);
        if (filterDataDto == null) {
            jpaQuery.from(institution);
        } else {
            Predicate dateCreatedOn = getTimestampPredicate(institution.createdOn, institution.updatedOn,
                    filterDataDto.getFromDate(), filterDataDto.getToDate());
            jpaQuery.from(institution).where(dateCreatedOn);
        }
        return jpaQuery.fetch();
    }

//    public List<BinTable> getBinTable(FilterDataDto filterDataDto) {
//        QBinTable binMaster = QBinTable.binTable;
//        JPAQuery jpaQuery = null;
//        jpaQuery = new JPAQuery(entityManager);
//        if (filterDataDto == null) {
//            jpaQuery.from(binMaster);
//        } else {
//            Predicate dateCreatedOn = getTimestampPredicate(binMaster.createdOn, binMaster.updatedOn,
//                    filterDataDto.getFromDate(), filterDataDto.getToDate());
//            jpaQuery.from(binMaster).where(dateCreatedOn).orderBy(binMaster.updatedOn.asc());
//            ;
//        }
//        return jpaQuery.fetch();
//    }
//
//    public List<BinAccountTransactionType> getBinAccountTransactionType(FilterDataDto filterDataDto) {
//        QBinAccountTransactionType binMaster = QBinAccountTransactionType.binAccountTransactionType;
//        JPAQuery jpaQuery = null;
//        jpaQuery = new JPAQuery(entityManager);
//        if (filterDataDto == null) {
//            jpaQuery.from(binMaster);
//        } else {
//            Predicate dateCreatedOn = getTimestampPredicate(binMaster.createdOn, binMaster.updatedOn,
//                    filterDataDto.getFromDate(), filterDataDto.getToDate());
//            jpaQuery.from(binMaster).where(dateCreatedOn).orderBy(binMaster.updatedOn.asc());
//            ;
//        }
//        return jpaQuery.fetch();
//    }
//
//    public List<BinAccountType> getBinAccountType(FilterDataDto filterDataDto) {
//        QBinAccountType binMaster = QBinAccountType.binAccountType;
//        JPAQuery jpaQuery = null;
//        jpaQuery = new JPAQuery(entityManager);
//        if (filterDataDto == null) {
//            jpaQuery.from(binMaster);
//        } else {
//            Predicate dateCreatedOn = getTimestampPredicate(binMaster.createdOn, binMaster.updatedOn,
//                    filterDataDto.getFromDate(), filterDataDto.getToDate());
//            jpaQuery.from(binMaster).where(dateCreatedOn).orderBy(binMaster.updatedOn.asc());
//            ;
//        }
//        return jpaQuery.fetch();
//    }

    public List<Region> getRegion(FilterDataDto filterDataDto) {
        QRegion institution = QRegion.region;
        JPAQuery jpaQuery = null;
        jpaQuery = new JPAQuery(entityManager);
        if (filterDataDto == null) {
            jpaQuery.from(institution);
        } else {
            Predicate dateCreatedOn = getTimestampPredicate(institution.createdOn, institution.updatedOn,
                    filterDataDto.getFromDate(), filterDataDto.getToDate());
            jpaQuery.from(institution).where(dateCreatedOn);
        }
        return jpaQuery.fetch();
    }

    public List<TerminalTag> getTerminalTag(FilterDataDto filterDataDto) {
        QTerminalTag terminalTag = QTerminalTag.terminalTag;
        JPAQuery jpaQuery = null;
        jpaQuery = new JPAQuery(entityManager);
        if (filterDataDto == null) {
            jpaQuery.from(terminalTag);
        } else {
            Predicate dateCreatedOn = getTimestampPredicate(terminalTag.createdOn, terminalTag.updatedOn,
                    filterDataDto.getFromDate(), filterDataDto.getToDate());
            jpaQuery.from(terminalTag).where(dateCreatedOn);
        }
        return jpaQuery.fetch();
    }

    public List<Tag> getTag(FilterDataDto filterDataDto) {
        QTag tag = QTag.tag;
        JPAQuery jpaQuery = null;
        jpaQuery = new JPAQuery(entityManager);
        if (filterDataDto == null) {
            jpaQuery.from(tag);
        } else {
            Predicate dateCreatedOn = getTimestampPredicate(tag.createdOn, tag.updatedOn,
                    filterDataDto.getFromDate(), filterDataDto.getToDate());
            jpaQuery.from(tag).where(dateCreatedOn);
        }
        return jpaQuery.fetch();
    }

//    public List<HolidayCalender> getHolidayCalendar(FilterDataDto filterDataDto) {
//        QHolidayCalender holidayCalender = QHolidayCalender.holidayCalender;
//        JPAQuery jpaQuery = null;
//        jpaQuery = new JPAQuery(entityManager);
//        if (filterDataDto == null) {
//            jpaQuery.from(holidayCalender);
//        } else {
//            Predicate dateCreatedOn = getTimestampPredicate(holidayCalender.createdOn, holidayCalender.updatedOn,
//                    filterDataDto.getFromDate(), filterDataDto.getToDate());
//            jpaQuery.from(holidayCalender).where(dateCreatedOn);
//        }
//        return jpaQuery.fetch();
//    }
}
